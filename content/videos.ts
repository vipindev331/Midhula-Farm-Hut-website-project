// Type of a video in the YouTube section. The videos are edited in the admin
// panel (YouTube) and loaded from Supabase. Without an id the card links to
// the channel.
export type Video = {
  id: string;
  title: { en: string; ml: string };
};
