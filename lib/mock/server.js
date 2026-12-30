// Fake backend built on Mock.js. It intercepts XMLHttpRequest calls to /api/* and keeps data in localStorage.
// Replace this file with real API routes later; the UI only talks to lib/api.js.
import Mock from "mockjs";
import { seed } from "./seed";
import { recommend } from "../rules";
import { ACTIONS, CATEGORIES, CITY, CONDITIONS, POINTS, miles } from "../constants";

const KEY = "revanta.db.v1";
let memory = null;
const load = () => {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch {}
  return memory || (memory = seed());
};
const save = (db) => {
  memory = db;
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch { fail(507, "Browser storage is full. Reset the demo data in Settings."); }
};

class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
function fail(status, message) { throw new ApiError(status, message); }
const uid = (p) => p + Mock.Random.string("lower", 8);
const now = () => new Date().toISOString();
const need = (cond, message, status = 400) => { if (!cond) fail(status, message); };
const find = (list, id, what) => list.find((x) => x.id === id) || fail(404, `${what} not found.`);
const publicUser = ({ password, ...u }) => u;
const balance = (db, userId) => db.txns.filter((t) => t.userId === userId).reduce((s, t) => s + t.delta, 0);
const held = (db, userId) => db.redemptions.filter((r) => r.userId === userId && r.status === "pending").reduce((s, r) => s + r.cost, 0);
const log = (db, productId, type, note) => db.events.push({ id: uid("e"), productId, type, note, date: now() });
const newest = (a, b) => (b.createdAt || b.date).localeCompare(a.createdAt || a.date);
const listingView = (db, l) => ({ ...l, seller: db.users.find((u) => u.id === l.ownerId)?.name || "Member", distance: miles(CITY, l) });
const claimView = (db, c) => ({ ...c, product: db.products.find((p) => p.id === c.productId), user: db.users.find((u) => u.id === c.userId)?.name, points: POINTS[c.action] });

const routes = [];
const route = (method, path, role, handler) =>
  routes.push({ method, re: new RegExp("^" + path.replace(/:\w+/g, "([^/]+)") + "$"), role, handler });

/* ---------- auth & profile ---------- */
route("POST", "/api/auth/login", null, ({ db, body }) => {
  const u = db.users.find((x) => x.email === body.email?.trim().toLowerCase() && x.password === body.password);
  need(u, "Wrong email or password.", 401);
  return { token: u.id, user: publicUser(u) };
});
route("POST", "/api/auth/signup", null, ({ db, body }) => {
  const email = body.email?.trim().toLowerCase();
  need(body.name?.trim(), "Enter your name.");
  need(/^\S+@\S+\.\S+$/.test(email), "Enter a valid email.");
  need(body.password?.length >= 8, "Password needs at least 8 characters.");
  need(!db.users.some((u) => u.email === email), "That email already has an account.", 409);
  const u = { id: uid("u"), name: body.name.trim(), email, password: body.password, role: "user", notifications: true };
  db.users.push(u);
  return { token: u.id, user: publicUser(u) };
});
route("GET", "/api/me", "any", ({ user }) => publicUser(user));
route("PUT", "/api/me", "any", ({ db, user, body }) => {
  if (body.email !== undefined) {
    const email = body.email.trim().toLowerCase();
    need(/^\S+@\S+\.\S+$/.test(email), "Enter a valid email.");
    need(!db.users.some((u) => u.email === email && u.id !== user.id), "That email is already in use.", 409);
    user.email = email;
  }
  if (body.name !== undefined) { need(body.name.trim(), "Enter your name."); user.name = body.name.trim(); }
  if (body.notifications !== undefined) user.notifications = !!body.notifications;
  return publicUser(user);
});

/* ---------- scan, products, dashboard ---------- */
const GUESSES = [
  [/chair|stool|seat/i, "Oak chair", "Furniture", "chair"], [/table|desk|sofa|shelf/i, "Wooden table", "Furniture", "chair"],
  [/lamp|light/i, "Desk lamp", "Home", "lamp"], [/bike|cycle/i, "City bike", "Sport", "bike"],
  [/phone|laptop|kettle|tv|radio/i, "Electronic device", "Electronics", "box"], [/shirt|coat|jacket|dress|jean/i, "Clothing item", "Clothing", "shirt"],
];
route("POST", "/api/scan", "user", ({ body }) => {
  if (body.sample) return { name: "Oak chair", category: "Furniture", condition: "Good", functionality: "minor", damage: "Loose joint", art: "chair", confidence: 92 };
  const hit = GUESSES.find(([re]) => re.test(body.fileName || ""));
  return hit
    ? { name: hit[1], category: hit[2], art: hit[3], condition: "Good", functionality: "works", damage: "", confidence: Mock.Random.integer(72, 89) }
    : { name: "", category: "Other", art: "box", condition: "Good", functionality: "works", damage: "", confidence: 0 };
});
route("POST", "/api/products", "user", ({ db, user, body }) => {
  need(body.name?.trim(), "Name the item.");
  need(CATEGORIES.includes(body.category) && CONDITIONS.includes(body.condition), "Choose a category and condition.");
  const rec = recommend(body);
  const p = { id: uid("p"), ownerId: user.id, name: body.name.trim(), category: body.category, condition: body.condition, functionality: body.functionality, damage: body.damage || "", preference: body.preference, image: body.image || null, art: body.art || "box", ...rec, status: "Assessed", createdAt: now() };
  db.products.push(p);
  log(db, p.id, "Scanned");
  log(db, p.id, `Recommended: ${rec.action}`);
  return p;
});
route("GET", "/api/products", "user", ({ db, user }) =>
  db.products.filter((p) => p.ownerId === user.id).sort(newest).map((p) => ({
    ...p,
    events: db.events.filter((e) => e.productId === p.id),
    claim: db.claims.filter((c) => c.productId === p.id).at(-1) || null,
  })));
route("PUT", "/api/products/:id", "user", ({ db, user, body, params }) => {
  const p = find(db.products, params[0], "Item");
  need(p.ownerId === user.id, "This item is not yours.", 403);
  need(ACTIONS.includes(body.action), "Unknown action.");
  need(!db.claims.some((c) => c.productId === p.id && c.status !== "rejected"), "This item already has a claim.", 409);
  p.action = body.action;
  p.reason = `You chose to ${body.action.toLowerCase()} this item.`;
  log(db, p.id, `Changed to: ${body.action}`);
  return p;
});
route("GET", "/api/dashboard", "user", ({ db, user }) => {
  const claims = db.claims.filter((c) => c.userId === user.id).sort(newest);
  return {
    points: balance(db, user.id),
    revived: new Set(claims.filter((c) => c.status === "approved").map((c) => c.productId)).size,
    pending: claims.filter((c) => c.status === "pending").length,
    activity: claims.slice(0, 4).map((c) => claimView(db, c)),
  };
});

/* ---------- services ---------- */
route("GET", "/api/services", null, ({ db }) => db.services);

/* ---------- listings & requests ---------- */
route("GET", "/api/listings", null, ({ db }) => db.listings.filter((l) => l.status === "active").map((l) => listingView(db, l)));
route("GET", "/api/my-listings", "user", ({ db, user }) => {
  const mine = db.listings.filter((l) => l.ownerId === user.id).sort(newest);
  const view = (r) => ({ ...r, listing: db.listings.find((l) => l.id === r.listingId), from: db.users.find((u) => u.id === r.userId) });
  const safe = (r) => ({ ...r, from: { name: r.from.name, email: r.status === "accepted" ? r.from.email : null } });
  return {
    listings: mine.map((l) => listingView(db, l)),
    received: db.requests.filter((r) => mine.some((l) => l.id === r.listingId)).sort(newest).map(view).map(safe),
    sent: db.requests.filter((r) => r.userId === user.id).sort(newest).map((r) => ({ ...r, listing: db.listings.find((l) => l.id === r.listingId) })),
  };
});
route("GET", "/api/listings/:id", null, ({ db, user, params }) => {
  const l = find(db.listings, params[0], "Listing");
  need(l.status === "active" || l.status === "reserved" || l.ownerId === user?.id || user?.role === "admin", "This listing is no longer available.", 404);
  return { ...listingView(db, l), myRequest: db.requests.find((r) => r.listingId === l.id && r.userId === user?.id) || null };
});
route("POST", "/api/listings", "user", ({ db, user, body }) => {
  need(body.title?.trim(), "Add a title.");
  need(["Resell", "Donate"].includes(body.type), "Choose resale or donation.");
  need(body.type === "Donate" || Number(body.price) > 0, "Enter a price above 0.");
  need(body.description?.trim(), "Add a short description.");
  const product = body.productId ? find(db.products, body.productId, "Item") : null;
  if (product) {
    need(product.ownerId === user.id, "This item is not yours.", 403);
    need(!db.listings.some((l) => l.productId === product.id && ["active", "reserved"].includes(l.status)), "This item is already listed.", 409);
  }
  const l = { id: uid("l"), ownerId: user.id, productId: product?.id || null, title: body.title.trim(), category: body.category, condition: body.condition, type: body.type, price: body.type === "Donate" ? 0 : Number(body.price), description: body.description.trim(), image: body.image || null, art: product?.art || "box", lat: CITY.lat + Mock.Random.float(-0.02, 0.02, 4, 4), lng: CITY.lng + Mock.Random.float(-0.02, 0.02, 4, 4), shareLocation: !!body.shareLocation, status: "active", createdAt: now() };
  db.listings.push(l);
  if (product) log(db, product.id, `Listed for ${l.type === "Donate" ? "donation" : "resale"}`);
  return l;
});
route("PUT", "/api/listings/:id", "user", ({ db, user, params }) => {
  const l = find(db.listings, params[0], "Listing");
  need(l.ownerId === user.id, "This listing is not yours.", 403);
  need(["active", "reserved"].includes(l.status), "This listing cannot be closed.", 409);
  l.status = "closed";
  return l;
});
route("POST", "/api/listings/:id/requests", "user", ({ db, user, body, params }) => {
  const l = find(db.listings, params[0], "Listing");
  need(l.status === "active", "This listing is not open.", 409);
  need(l.ownerId !== user.id, "This is your own listing.");
  need(!db.requests.some((r) => r.listingId === l.id && r.userId === user.id), "You already sent a request.", 409);
  need(body.message?.trim(), "Write a short message.");
  const r = { id: uid("q"), listingId: l.id, userId: user.id, message: body.message.trim(), status: "pending", createdAt: now() };
  db.requests.push(r);
  return r;
});
route("PUT", "/api/requests/:id", "user", ({ db, user, body, params }) => {
  const r = find(db.requests, params[0], "Request");
  const l = find(db.listings, r.listingId, "Listing");
  need(l.ownerId === user.id, "Only the owner can answer.", 403);
  need(r.status === "pending" && l.status === "active", "This request can no longer be answered.", 409);
  r.status = body.accept ? "accepted" : "declined";
  if (body.accept) l.status = "reserved";
  return r;
});

/* ---------- claims & wallet ---------- */
route("POST", "/api/claims", "user", ({ db, user, body }) => {
  const p = find(db.products, body.productId, "Item");
  need(p.ownerId === user.id, "This item is not yours.", 403);
  need(ACTIONS.includes(body.action), "Choose the completed action.");
  need(body.proof, "Attach a photo or receipt.");
  need(!db.claims.some((c) => c.productId === p.id && c.action === body.action && c.status !== "rejected"), "A claim for this item and action already exists.", 409);
  const c = { id: uid("c"), userId: user.id, productId: p.id, action: body.action, proof: body.proof, note: body.note || "", status: "pending", createdAt: now() };
  db.claims.push(c);
  p.status = "In review";
  log(db, p.id, "Proof submitted");
  return c;
});
route("GET", "/api/wallet", "user", ({ db, user }) => ({
  balance: balance(db, user.id),
  available: balance(db, user.id) - held(db, user.id),
  transactions: db.txns.filter((t) => t.userId === user.id).sort(newest),
  redemptions: db.redemptions.filter((r) => r.userId === user.id).sort(newest),
  rewards: db.rewards.filter((r) => r.available),
}));
route("POST", "/api/redemptions", "user", ({ db, user, body }) => {
  const reward = find(db.rewards, body.rewardId, "Reward");
  need(reward.available, "This reward is unavailable.", 409);
  need(balance(db, user.id) - held(db, user.id) >= reward.cost, "Not enough available points.", 409);
  const r = { id: uid("d"), userId: user.id, rewardId: reward.id, name: reward.name, cost: reward.cost, status: "pending", createdAt: now() };
  db.redemptions.push(r);
  return r;
});

/* ---------- admin ---------- */
route("GET", "/api/admin/claims", "admin", ({ db }) => ({
  claims: [...db.claims].sort(newest).map((c) => claimView(db, c)),
  redemptions: [...db.redemptions].sort(newest).map((r) => ({ ...r, user: db.users.find((u) => u.id === r.userId)?.name, balance: balance(db, r.userId) })),
}));
route("POST", "/api/admin/claims/:id", "admin", ({ db, user, body, params }) => {
  const c = find(db.claims, params[0], "Claim");
  need(c.status === "pending", "This claim was already reviewed.", 409);
  need(body.approve || body.reason?.trim(), "Give a reason for rejecting.");
  const p = find(db.products, c.productId, "Item");
  Object.assign(c, { status: body.approve ? "approved" : "rejected", reason: body.reason || "", reviewerId: user.id, reviewedAt: now() });
  if (body.approve) {
    db.txns.push({ id: uid("t"), userId: c.userId, delta: POINTS[c.action], reason: `${p.name} ${c.action.toLowerCase()} verified`, refId: c.id, date: now() });
    p.status = "Verified";
    log(db, p.id, `${c.action} verified`, `+${POINTS[c.action]} points`);
    db.listings.filter((l) => l.productId === p.id && ["active", "reserved"].includes(l.status)).forEach((l) => (l.status = "closed"));
  } else {
    p.status = "Proof rejected";
    log(db, p.id, "Proof rejected", body.reason);
  }
  return c;
});
route("POST", "/api/admin/redemptions/:id", "admin", ({ db, user, body, params }) => {
  const r = find(db.redemptions, params[0], "Redemption");
  need(r.status === "pending", "This request was already handled.", 409);
  need(body.approve || body.reason?.trim(), "Give a reason for rejecting.");
  if (body.approve) {
    need(balance(db, r.userId) >= r.cost, "Balance is too low.", 409);
    db.txns.push({ id: uid("t"), userId: r.userId, delta: -r.cost, reason: `Redeemed: ${r.name}`, refId: r.id, date: now() });
  }
  Object.assign(r, { status: body.approve ? "approved" : "rejected", reason: body.reason || "", reviewerId: user.id, reviewedAt: now() });
  return r;
});

const cleanService = (b) => {
  need(b.name?.trim() && b.address?.trim(), "Name and address are required.");
  need(ACTIONS.includes(b.action) && b.action !== "Resell", "Choose an action.");
  need(b.categories?.length, "Pick at least one category.");
  const lat = Number(b.lat), lng = Number(b.lng);
  need(b.lat !== "" && b.lng !== "" && Math.abs(lat) <= 90 && Math.abs(lng) <= 180, "Enter valid coordinates.");
  return { name: b.name.trim(), address: b.address.trim(), action: b.action, categories: b.categories, lat, lng, hours: b.hours || "", contact: b.contact || "" };
};
const cleanReward = (b) => {
  need(b.name?.trim(), "Name the reward.");
  need(Number.isInteger(Number(b.cost)) && Number(b.cost) > 0, "Point cost must be a whole number above 0.");
  return { name: b.name.trim(), cost: Number(b.cost), description: b.description || "", available: b.available !== false };
};
route("GET", "/api/admin/catalog", "admin", ({ db }) => ({ services: db.services, rewards: db.rewards }));
for (const [kind, clean] of [["services", cleanService], ["rewards", cleanReward]]) {
  route("POST", `/api/admin/${kind}`, "admin", ({ db, body }) => { const x = { id: uid(kind[0]), ...clean(body) }; db[kind].push(x); return x; });
  route("PUT", `/api/admin/${kind}/:id`, "admin", ({ db, body, params }) => Object.assign(find(db[kind], params[0], "Entry"), clean(body)));
  route("DELETE", `/api/admin/${kind}/:id`, "admin", ({ db, params }) => { find(db[kind], params[0], "Entry"); db[kind] = db[kind].filter((x) => x.id !== params[0]); return true; });
}
route("GET", "/api/admin/activity", "admin", ({ db }) => ({
  listings: [...db.listings].sort(newest).map((l) => listingView(db, l)),
  transactions: [...db.txns].sort(newest).map((t) => ({ ...t, user: db.users.find((u) => u.id === t.userId)?.name })),
}));
route("PUT", "/api/admin/listings/:id", "admin", ({ db, body, params }) => {
  const l = find(db.listings, params[0], "Listing");
  need(["active", "hidden", "removed"].includes(body.status), "Unknown status.");
  if (body.status === "active") need(l.status === "hidden", "Only hidden listings can be restored.", 409);
  l.status = body.status;
  return l;
});

/* ---------- dispatcher ---------- */
Mock.setup({ timeout: "150-400" });
Mock.mock(/\/api\//, (options) => {
  const url = new URL(options.url, location.origin);
  const method = options.type.toUpperCase();
  try {
    if (url.pathname === "/api/demo/reset") { memory = null; localStorage.removeItem(KEY); return { status: 200, data: true }; }
    const match = routes.find((r) => r.method === method && r.re.test(url.pathname));
    need(match, "Unknown endpoint.", 404);
    const db = load();
    let token = null;
    try { token = localStorage.getItem("revanta.token"); } catch {}
    const user = db.users.find((u) => u.id === token) || null;
    if (match.role) {
      need(user, "Please log in.", 401);
      need(match.role === "any" || user.role === match.role, "You do not have access to this.", 403);
    }
    const body = options.body ? JSON.parse(options.body) : {};
    const data = match.handler({ db, user, body, params: url.pathname.match(match.re).slice(1) });
    if (method !== "GET") save(db);
    return { status: 200, data: structuredClone(data) };
  } catch (e) {
    if (!(e instanceof ApiError)) console.error(e);
    return { status: e.status || 500, error: e.message };
  }
});
