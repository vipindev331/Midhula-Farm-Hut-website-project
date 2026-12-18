// Customer reviews shown on the homepage, copied word for word from the
// farm's Google reviews. `url` is the link to that review on Google; while it
// is empty, the card's "See the review" button is hidden.
export type Review = {
  name: string;
  note: string; // small line under the name
  rating: number;
  text: string;
  url: string;
  color: string; // accent for the avatar, quote mark and button: only colours already used on the homepage
};

// "See all reviews" button: the farm's reviews on Google (the #lrd part opens the reviews panel)
export const allReviewsUrl =
  "https://www.google.com/search?q=Midhula+Farm+Hut+review#lrd=0x3ba7f91940835a23:0x2cdafc117da5a927,1,,,,";

// Overall Google rating, copied from the farm's Google listing. Update it by hand now and then.
export const overall = { rating: 4.7, count: 120 };

export const reviews: Review[] = [
  {
    name: "Sreejit Rajan",
    note: "Local Guide · ordered from Trivandrum",
    rating: 5,
    text: "Wide variety of fishes available with Midhula Farm Hut. They will provide online delivery to everywhere. I ordered the fishes from Trivandrum and got the fish the very next day. The packing was so good and all fishes were healthy.",
    url: "https://maps.app.goo.gl/XZqjdHXkegdnUdUD6",
    color: "var(--color-leaf)",
  },
  {
    name: "Suku S",
    note: "Delivered to Hyderabad",
    rating: 5,
    text: "I had also ordered live fish from Midhula to Hyderabad, the fish and live plants were received without any damage due to the quality packaging. More happy is that by the end of a month, red Jewel hatched and now the tank was full of babies.",
    url: "https://maps.app.goo.gl/McAQ887SbRnR94cy8",
    color: "#f2c85a",
  },
  {
    name: "Fathima Hashim",
    note: "Google review",
    rating: 5,
    text: "Seller and customer communication payankara simple and helpful ahn. Enth dbt choichalum oru madiyum koodathe paranj clear aakum. Live fish ekke ship cheyth therumbol nalla qualityilum safetyilum ahn therunath.",
    url: "https://maps.app.goo.gl/a9Xs9n6YDybQHXJe9",
    color: "var(--color-magenta-soft)",
  },
  {
    name: "Divya Jubithlal",
    note: "Google review",
    rating: 5,
    text: "Different varieties of guppies are available in this farm. Good quality fish. Courier service is also available. I bought two pair of hybrid guppies. They are healthy and very beautiful.",
    url: "https://maps.app.goo.gl/V4Mv6My5p6jAwUAd9",
    color: "var(--color-water-soft)",
  },
  {
    name: "Jithson Jose",
    note: "Local Guide",
    rating: 5,
    text: "The quality of the fish was outstanding and delivered right to my doorstep. The team was professional, punctual, and took extra care.",
    url: "https://maps.app.goo.gl/7FNVHxmmTUULvhTV7",
    color: "var(--color-magenta-light)",
  },
];
