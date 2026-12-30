import { CITY } from "../constants";

const at = (dLat, dLng) => ({ lat: CITY.lat + dLat, lng: CITY.lng + dLng });
const d = (s) => `2026-${s}T10:00:00.000Z`;

export function seed() {
  const users = [
    { id: "u1", name: "Alex Morgan", email: "alex@example.com", password: "password123", role: "user", notifications: true },
    { id: "u2", name: "Jamie Lee", email: "jamie@example.com", password: "password123", role: "user", notifications: true },
    { id: "a1", name: "Sam Admin", email: "admin@revanta.demo", password: "admin12345", role: "admin", notifications: true },
  ];
  const products = [], claims = [], txns = [], events = [];
  const history = [
    ["p1", "Desk lamp", "Home", "lamp", "Repair", "12-21", 50],
    ["p2", "Winter coat", "Clothing", "shirt", "Donate", "12-18", 40],
    ["p3", "Road bike", "Sport", "bike", "Repair", "12-09", 50],
    ["p4", "Box of books", "Home", "box", "Donate", "11-28", 40],
    ["p5", "Electric kettle", "Electronics", "box", "Repair", "11-15", 50],
    ["p6", "Toy set", "Other", "box", "Donate", "11-02", 40],
    ["p7", "Denim jacket", "Clothing", "shirt", "Repair", "10-20", 50],
  ];
  history.forEach(([id, name, category, art, action, date, points], i) => {
    products.push({ id, ownerId: "u1", name, category, art, condition: "Good", functionality: action === "Repair" ? "minor" : "works", action, reason: "Earlier verified action.", status: "Verified", createdAt: d(date) });
    claims.push({ id: `c${i + 1}`, userId: "u1", productId: id, action, note: "Receipt attached", status: "approved", reviewerId: "a1", createdAt: d(date), reviewedAt: d(date) });
    txns.push({ id: `t${i + 1}`, userId: "u1", delta: points, reason: `${name} ${action.toLowerCase()} verified`, refId: `c${i + 1}`, date: d(date) });
    events.push({ id: `e${i + 1}`, productId: id, type: `${action} verified`, note: `+${points} points`, date: d(date) });
  });
  products.push({ id: "p8", ownerId: "u1", name: "Oak chair", category: "Furniture", art: "chair", condition: "Good", functionality: "minor", damage: "Loose joint", action: "Repair", reason: "The frame looks reusable. A local furniture repair partner can help secure the loose joint.", status: "In review", createdAt: d("12-26") });
  claims.push({ id: "c8", userId: "u1", productId: "p8", action: "Repair", note: "Repaired at Wood & Joint Workshop.", status: "pending", createdAt: d("12-28") });
  events.push(
    { id: "e8", productId: "p8", type: "Scanned", date: d("12-26") },
    { id: "e9", productId: "p8", type: "Recommended: Repair", date: d("12-26") },
    { id: "e10", productId: "p8", type: "Proof submitted", date: d("12-28") },
  );

  const listings = [
    { id: "l1", ownerId: "u2", title: "Oak dining chair", category: "Furniture", art: "chair", condition: "Good", type: "Resell", price: 35, description: "Solid oak dining chair with a curved back and a natural finish. Light wear on the seat, with sturdy joints. Pickup only.", ...at(0.0174, 0.0), shareLocation: true, status: "active", createdAt: d("12-22") },
    { id: "l2", ownerId: "u2", title: "Adjustable desk lamp", category: "Home", art: "lamp", condition: "Like new", type: "Resell", price: 18, description: "Metal desk lamp with an adjustable arm. Bulb included.", ...at(-0.0304, 0.0), shareLocation: true, status: "active", createdAt: d("12-23") },
    { id: "l3", ownerId: "u2", title: "City commuter bike", category: "Sport", art: "bike", condition: "Fair", type: "Resell", price: 95, description: "Single-speed commuter. Rides well; some scratches on the frame.", ...at(0.0492, 0.0), shareLocation: true, status: "active", createdAt: d("12-24") },
  ];

  const svc = (id, name, action, categories, address, dLat, dLng, hours, contact = "") => ({ id, name, action, categories, address, ...at(dLat, dLng), hours, contact });
  const all = ["Furniture", "Home", "Sport", "Electronics", "Clothing", "Other"];
  const services = [
    svc("s1", "Wood & Joint Workshop", "Repair", ["Furniture"], "Sample address, NW district", 0.0116, 0, "Open until 6 PM", "555-0101"),
    svc("s2", "Second Life Repair Co.", "Repair", ["Furniture"], "Sample address, SE district", -0.012, 0.028, "Chair and upholstery repair", "555-0102"),
    svc("s3", "Fixit Electronics Bench", "Repair", ["Electronics", "Home"], "Sample address, NE district", 0.008, 0.022, "Open until 7 PM"),
    svc("s4", "Spoke & Stitch", "Repair", ["Sport", "Clothing", "Other"], "Sample address, SW district", -0.015, -0.012, "Tue to Sat"),
    svc("s5", "Neighbors Donation Center", "Donate", all, "Sample address, Downtown", -0.004, -0.009, "Open until 5 PM"),
    svc("s6", "Warm Closet Collective", "Donate", ["Clothing", "Home"], "Sample address, N district", 0.026, -0.006, "Weekends"),
    svc("s7", "City E-Waste Point", "Recycle", ["Electronics", "Home"], "Sample address, Industrial area", 0.019, -0.026, "Open until 4 PM"),
    svc("s8", "Green Loop Recycling Center", "Recycle", all, "Sample address, SE district", -0.022, 0.015, "Open until 6 PM"),
  ];
  const rewards = [
    { id: "r1", name: "Reusable tote bag", cost: 100, description: "Organic cotton demo tote.", available: true },
    { id: "r2", name: "Café voucher (demo)", cost: 200, description: "Sample reward with no cash value.", available: true },
    { id: "r3", name: "Repair tool kit", cost: 450, description: "Basic household repair set.", available: true },
  ];
  return { users, products, claims, txns, events, listings, requests: [], services, rewards, redemptions: [] };
}
