// Curated Instagram posts for the "From the farm" grid. Not a live feed.
// TODO: replace each entry with a real post: its URL (instagram.com/p/...)
// and a square image saved to /public/images/instagram/.
export type InstagramPost = {
  href: string;
  image?: string;
  alt: string;
  tone: string; // background colour for the placeholder tile
};

const profile = "https://www.instagram.com/midhula_farm_hut/";

export const instagramPosts: InstagramPost[] = [
  { href: profile, alt: "Guppies at Midhula Farm Hut", tone: "#a0106e" },
  { href: profile, alt: "Swordtails at Midhula Farm Hut", tone: "#2f6fd6" },
  { href: profile, alt: "Guppy fry at Midhula Farm Hut", tone: "#3daa4f" },
  { href: profile, alt: "Fish ponds at Midhula Farm Hut", tone: "#1f4fa8" },
  { href: profile, alt: "Fish food at Midhula Farm Hut", tone: "#c4527f" },
  { href: profile, alt: "Packing an order at Midhula Farm Hut", tone: "#2a8a5a" },
];
