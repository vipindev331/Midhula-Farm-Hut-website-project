// Official links and contact details, as shared by the organiser.
export const site = {
  name: "Midhula Farm Hut",
  tagline: "Find your need and feel the reality",
  description:
    "Farm-bred guppies, swordtails and fish food from a family fish farm in Thrissur, Kerala. Affordable prices, safe courier across India. Order on WhatsApp.",

  // The business link cannot carry pre-filled text. When the organiser
  // confirms the WhatsApp number, put it here with the country code and no
  // "+" (for example "91XXXXXXXXXX"), and every Enquire button will pre-fill
  // the fish name.
  whatsappNumber: "",
  whatsappBusinessLink: "https://wa.me/message/PVOGZKLF7AGGK1",

  instagram: { handle: "@midhula_farm_hut", url: "https://www.instagram.com/midhula_farm_hut/" },
  youtube: { handle: "@Midhula_Farm_Hut", url: "https://www.youtube.com/@Midhula_Farm_Hut" },
  // TODO: replace with the Facebook page URL once the organiser shares it.
  facebook: { url: "https://www.facebook.com/search/top?q=Midhula%20Farm%20Hut" },
  email: "midhulafarmhut@gmail.com",

  address: {
    lines: ["Nooluvally, Mupliyam Chembuchira Road", "Chembuchira, Thrissur 680684", "Kerala, India"],
    locality: "Chembuchira",
    region: "Kerala",
    postalCode: "680684",
  },
  mapUrl: "https://g.page/midhula-farm-hut",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Midhula+Farm+Hut%2C+Chembuchira%2C+Thrissur+680684",
} as const;
