// Types for the featured fish on the homepage. The fish themselves come from
// Supabase (products marked "Show on homepage" in the admin panel).

export type FishArt =
  | { kind: "guppy"; body: [string, string]; tail: [string, string, string]; pattern?: "spots" | "mosaic" }
  | { kind: "swordtail"; body: [string, string]; tail: [string, string, string] }
  | { kind: "fry" }
  | { kind: "food" };

export type Fish = {
  slug: string;
  name: { en: string; ml: string };
  category: "guppy" | "swordtail" | "fry" | "food"; // picks the drawing when there is no photo
  group?: { slug: string; en: string; ml: string }; // the category set in the admin panel
  image?: string;
  art: FishArt;
  price?: { amount: number; unit?: string }; // none: "Message for price"
  stock: "in_stock" | "low_stock" | "out_of_stock";
};

// Drawing shown for a product that has no photo yet, by category
export const categoryArt: Record<Fish["category"], FishArt> = {
  guppy: { kind: "guppy", body: ["#f3d9ea", "#d6338f"], tail: ["#ff6fbf", "#a0106e", "#4a0634"] },
  swordtail: { kind: "swordtail", body: ["#ffb4a1", "#e0402a"], tail: ["#ff7a4d", "#d6331a", "#1a0a08"] },
  fry: { kind: "fry" },
  food: { kind: "food" },
};
