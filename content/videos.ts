// YouTube videos for the "Watch us on YouTube" section.
// TODO: add the video ID of each (the part after "watch?v=" or "shorts/").
// Without an ID the card links to the channel.
export type Video = {
  id: string;
  title: { en: string; ml: string };
};

export const videos: Video[] = [
  { id: "", title: { en: "Fish food: Artemia, flakes and spirulina", ml: "മീൻ തീറ്റ: ആർട്ടീമിയ, ഫ്ലേക്സ്, സ്പിരുലിന" } },
  { id: "", title: { en: "Breeding swordtails at the farm", ml: "ഫാമിലെ സ്വോർഡ്ടെയിൽ ബ്രീഡിംഗ്" } },
  { id: "", title: { en: "A new batch of guppy fry", ml: "പുതിയ ഗപ്പി കുഞ്ഞുങ്ങൾ" } },
];
