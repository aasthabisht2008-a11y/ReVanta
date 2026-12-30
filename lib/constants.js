// Pilot city. Change these (and the seed data in lib/mock/seed.js) to move the demo elsewhere.
export const CITY = { name: "Portland, OR", lat: 45.5231, lng: -122.6765 };
export const CURRENCY = "$";
export const ACTIONS = ["Repair", "Donate", "Resell", "Recycle"];
export const POINTS = { Repair: 50, Resell: 30, Donate: 40, Recycle: 25 };
export const CATEGORIES = ["Furniture", "Home", "Sport", "Electronics", "Clothing", "Other"];
export const CONDITIONS = ["Like new", "Good", "Fair", "Poor"];
export const FUNCTIONALITY = [
  { value: "works", label: "Works fully" },
  { value: "minor", label: "Has a minor fault" },
  { value: "broken", label: "Does not work" },
];

export function miles(a, b) {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 7917.5 * Math.asin(Math.sqrt(h));
}
export const day = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
