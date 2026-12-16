// Type of a tile in the Instagram section. The tiles are edited in the admin
// panel (Instagram) and loaded from Supabase.
export type InstagramPost = {
  href: string;
  image?: string;
  alt: string;
  tone: string; // background colour for the tile when there is no photo
};
