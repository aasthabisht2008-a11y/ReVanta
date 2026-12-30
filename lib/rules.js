// Rule-based recommendation: condition + functionality + preference -> one action and a reason.
export function recommend({ condition, functionality, preference = "auto", name = "item", damage = "" }) {
  const thing = name.toLowerCase();
  const pick = (action, reason) => ({ action, reason });
  if (preference === "Recycle") return pick("Recycle", `You chose recycling. A drop-off point can recover materials from your ${thing}.`);
  if (functionality === "broken" && condition === "Poor")
    return pick("Recycle", `It does not work and is in poor condition, so material recovery is the best option.`);
  if (functionality !== "works")
    return pick("Repair", `The ${thing} looks reusable. A local repair partner can help${damage ? ` with: ${damage.toLowerCase()}` : " fix the fault"}.`);
  if (preference !== "auto") return pick(preference, `It works, and you prefer to ${preference.toLowerCase()} it.`);
  if (condition === "Poor") return pick("Recycle", `It works but is in poor condition, so it is unlikely to be reused.`);
  if (condition === "Like new") return pick("Resell", `It is nearly new and works, so it can hold resale value nearby.`);
  return pick("Donate", `It works and is in ${condition.toLowerCase()} condition. Someone else can put it to good use.`);
}
