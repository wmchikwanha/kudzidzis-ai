export const DEMO_ROLES = [
  {
    id: "lecturer",
    label: "Lecturer",
    blurb: "Redesign your own exam questions and export them to students.",
  },
  {
    id: "dean",
    label: "Dean / Head of Department",
    blurb: "Review redesign rationale and governance logs across your faculty.",
  },
  {
    id: "qa",
    label: "Quality Assurance Officer",
    blurb: "Audit the paper trail: hashes, ZIMCHE mapping, and declarations.",
  },
] as const;

export type DemoRoleId = (typeof DEMO_ROLES)[number]["id"];

const KEY = "kudzidzisai.demo-role";

export function getDemoRole(): DemoRoleId | null {
  if (typeof window === "undefined") return null;
  const v = window.localStorage.getItem(KEY);
  return DEMO_ROLES.some((r) => r.id === v) ? (v as DemoRoleId) : null;
}

export function setDemoRole(role: DemoRoleId) {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, role);
}

export function clearDemoRole() {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
}

export function roleLabel(role: DemoRoleId | null) {
  return DEMO_ROLES.find((r) => r.id === role)?.label ?? "";
}