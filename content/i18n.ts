// English and Malayalam text for the homepage.
export type Lang = "en" | "ml";

const en = {
  skip: "Skip to content",
  nav: { home: "Home", fish: "Shop", farm: "Our Farm", videos: "Videos", reviews: "Reviews", contact: "Contact" },
  menu: "Menu",
  close: "Close menu",
  cart: {
    title: "Your cart",
    label: "Cart",
    open: "Open cart",
    closeCart: "Close cart",
    add: "Add to cart",
    empty: "Your cart is empty.",
    browse: "Browse products",
    priceOnRequest: "Price on request",
    total: "Total",
    items: "{n} items",
    unpriced: "+ {n} with price to confirm on WhatsApp",
    delivery: "Delivery charges are confirmed on WhatsApp.",
    send: "Send enquiry on WhatsApp",
    copied: "The order is copied. Paste it in the WhatsApp chat.",
    clear: "Clear cart",
    remove: "Remove",
    qty: "Quantity",
    less: "One less",
    more: "One more",
    details: "Delivery details",
    detailsNote: "All fields are required. We use them only to deliver your order.",
    name: "Full name",
    phone: "Phone number",
    address: "Full address",
    addressHint: "House name / number, street, area, town, district",
    pincode: "Pincode",
    errors: {
      required: "Please fill this in.",
      phone: "Enter a 10-digit mobile number.",
      address: "Please enter the full address.",
      pincode: "Enter a 6-digit pincode.",
    },
    fixErrors: "Please fill in your delivery details to send the order.",
  },
  order: "Order via WhatsApp",
  langLabel: "Language",

  hero: {
    eyebrow: "Farm-Raised Fish · Thrissur, Kerala",
    tagline: "Find Your Favourite Fish. Build Your Dream Aquarium",
    body: "Shop beautiful ornamental fish, quality fish food and aquarium accessories, all in one place.",
    seeFish: "Shop Now",
  },

  trust: [
    { title: "Farm-bred", text: "Raised in our own ponds and tanks" },
    { title: "Healthy stock", text: "Active, well-fed fish" },
    { title: "Safe courier", text: "Delivered across India" },
    { title: "Affordable prices", text: "Fair rates for every hobbyist" },
  ],

  fish: {
    kicker: "Featured products",
    title: "Fresh from our ponds",
    body: "A few favourites from the farm. Tap Enquire and we reply on WhatsApp with today's stock and price.",
    enquire: "Enquire",
    price: "Message for price",
    viewAll: "View all products",
    allTitle: "All our products",
    allBody: "Every item we have. Tap one for photos and details.",
    all: "All",
    search: "Search items",
    none: "No items match your search.",
    count: "{n} items",
    lowStock: "Few left",
    inStock: "In stock",
    back: "All products",
    orderThis: "Order this on WhatsApp",
    details: "View details",
    noDescription: "Message us on WhatsApp for details, today's stock and delivery to your place.",
    delivery: "Packed with care and sent by safe courier anywhere in India.",
    outOfStock: "Out of stock",
    empty: "Our product list is being updated. Message us on WhatsApp for today's stock and prices.",
    categories: { guppy: "Guppy", swordtail: "Swordtail", fry: "Fry", food: "Fish food" },
  },

  story: {
    kicker: "Our story",
    title: "A family farm in Thrissur",
    body: [
      "Midhula Farm Hut is a family-run fish farm at Chembuchira, Mupliyam, in Thrissur district. We breed guppies, swordtails and other ornamental and edible fish in our own ponds and tanks.",
      "Every fish is raised on the farm and every order is packed by hand, so it reaches you lively, wherever you are in India.",
    ],
    points: ["Bred on our own farm", "Packed by hand", "Orders on WhatsApp and Instagram"],
  },

  instagram: {
    kicker: "From the farm",
    title: "Life at the ponds",
    body: "New batches, feeding time and daily life at the farm, on our Instagram.",
    follow: "Follow on Instagram",
    view: "View on Instagram",
  },

  videos: {
    kicker: "Watch us on YouTube",
    title: "See the farm in action",
    body: "Breeding notes, fry batches and fish food, mostly in Malayalam.",
    play: "Play video",
    channel: "Visit the channel",
    watch: "Watch on YouTube",
  },

  reviews: {
    kicker: "Customer reviews",
    title: "What our customers say",
    see: "See the review",
    seeAll: "See all reviews",
    count: "{n} reviews",
    overall: "Rated {r} out of 5 from {n} Google reviews",
    stars: "{n} out of 5 stars",
    prev: "Previous reviews",
    next: "More reviews",
  },

  how: {
    kicker: "How to order",
    title: "Four easy steps",
    steps: [
      { title: "Choose your items", text: "Browse our fish, fish food and aquarium accessories." },
      { title: "Order via WhatsApp", text: "Send us your items and how many. We confirm stock and price." },
      { title: "Packed with care", text: "We pack every order by hand so your fish travel safely." },
      { title: "Shipped to you", text: "Sent by safe courier anywhere in India." },
    ],
  },

  visit: {
    kicker: "Visit the farm",
    title: "Come and pick your items",
    body: "You are welcome to see the ponds and choose your items in person. Message us before you come.",
    address: "Address",
    phone: "Phone",
    directions: "Get directions",
    map: "Open in Google Maps",
  },

  footer: {
    rights: "All rights reserved.",
    follow: "Follow us",
    email: "Email",
  },
};

export type Dictionary = typeof en;

const ml: Dictionary = {
  skip: "ഉള്ളടക്കത്തിലേക്ക് പോകൂ",
  nav: { home: "ഹോം", fish: "ഷോപ്പ്", farm: "ഞങ്ങളുടെ ഫാം", videos: "വീഡിയോകൾ", reviews: "റിവ്യൂകൾ", contact: "ബന്ധപ്പെടുക" },
  menu: "മെനു",
  close: "മെനു അടയ്ക്കുക",
  cart: {
    title: "നിങ്ങളുടെ കാർട്ട്",
    open: "കാർട്ട് തുറക്കുക",
    closeCart: "കാർട്ട് അടയ്ക്കുക",
    add: "കാർട്ടിൽ ചേർക്കൂ",
    label: "കാർട്ട്",
    empty: "നിങ്ങളുടെ കാർട്ട് ശൂന്യമാണ്.",
    browse: "ഉൽപ്പന്നങ്ങൾ കാണൂ",
    priceOnRequest: "വില അന്വേഷിക്കൂ",
    total: "ആകെ",
    items: "{n} എണ്ണം",
    unpriced: "+ {n} എണ്ണത്തിന്റെ വില വാട്സ്ആപ്പിൽ അറിയിക്കും",
    delivery: "ഡെലിവറി ചാർജ് വാട്സ്ആപ്പിൽ അറിയിക്കും.",
    send: "വാട്സ്ആപ്പിൽ അന്വേഷണം അയയ്ക്കൂ",
    copied: "ഓർഡർ കോപ്പി ചെയ്തു. വാട്സ്ആപ്പ് ചാറ്റിൽ പേസ്റ്റ് ചെയ്യൂ.",
    clear: "കാർട്ട് മായ്ക്കൂ",
    remove: "നീക്കം ചെയ്യൂ",
    qty: "എണ്ണം",
    less: "ഒന്ന് കുറയ്ക്കൂ",
    more: "ഒന്ന് കൂട്ടൂ",
    details: "ഡെലിവറി വിവരങ്ങൾ",
    detailsNote: "എല്ലാ വിവരങ്ങളും നിർബന്ധമാണ്. ഓർഡർ എത്തിക്കാൻ മാത്രമാണ് ഇവ ഉപയോഗിക്കുന്നത്.",
    name: "പൂർണ്ണ പേര്",
    phone: "ഫോൺ നമ്പർ",
    address: "പൂർണ്ണ വിലാസം",
    addressHint: "വീട്ടുപേര് / നമ്പർ, റോഡ്, സ്ഥലം, പട്ടണം, ജില്ല",
    pincode: "പിൻകോഡ്",
    errors: {
      required: "ഇത് പൂരിപ്പിക്കൂ.",
      phone: "10 അക്ക മൊബൈൽ നമ്പർ നൽകൂ.",
      address: "പൂർണ്ണ വിലാസം നൽകൂ.",
      pincode: "6 അക്ക പിൻകോഡ് നൽകൂ.",
    },
    fixErrors: "ഓർഡർ അയയ്ക്കാൻ ഡെലിവറി വിവരങ്ങൾ പൂരിപ്പിക്കൂ.",
  },
  order: "വാട്സ്ആപ്പ് വഴി ഓർഡർ ചെയ്യൂ",
  langLabel: "ഭാഷ",

  hero: {
    eyebrow: "ഫാമിൽ വളർത്തിയ മത്സ്യങ്ങൾ · തൃശൂർ, കേരളം",
    tagline: "Find Your Favourite Fish. Build Your Dream Aquarium",
    body: "മനോഹരമായ അലങ്കാര മത്സ്യങ്ങൾ, ഗുണമേന്മയുള്ള മത്സ്യത്തീറ്റ, അക്വേറിയം ആക്സസറികൾ — എല്ലാം ഒരിടത്ത്.",
    seeFish: "ഇപ്പോൾ വാങ്ങൂ",
  },

  trust: [
    { title: "ഫാമിൽ വളർത്തിയത്", text: "സ്വന്തം കുളങ്ങളിലും ടാങ്കുകളിലും" },
    { title: "ആരോഗ്യമുള്ള മീനുകൾ", text: "ഉന്മേഷമുള്ള, നന്നായി പരിപാലിച്ചവ" },
    { title: "സുരക്ഷിത കൊറിയർ", text: "ഇന്ത്യയിലെവിടെയും എത്തിക്കുന്നു" },
    { title: "താങ്ങാവുന്ന വില", text: "എല്ലാവർക്കും ന്യായമായ നിരക്ക്" },
  ],

  fish: {
    kicker: "പ്രധാന ഉൽപ്പന്നങ്ങൾ",
    title: "ഞങ്ങളുടെ കുളങ്ങളിൽ നിന്ന് നേരിട്ട്",
    body: "ഫാമിലെ ചില പ്രിയപ്പെട്ടവ. 'അന്വേഷിക്കൂ' അമർത്തിയാൽ ഇന്നത്തെ സ്റ്റോക്കും വിലയും വാട്സ്ആപ്പിൽ അറിയിക്കാം.",
    enquire: "അന്വേഷിക്കൂ",
    price: "വിലയ്ക്ക് മെസേജ് ചെയ്യൂ",
    viewAll: "എല്ലാ ഉൽപ്പന്നങ്ങളും കാണൂ",
    allTitle: "ഞങ്ങളുടെ എല്ലാ ഉൽപ്പന്നങ്ങളും",
    allBody: "ഞങ്ങളുടെ എല്ലാ ഉൽപ്പന്നങ്ങളും. ഫോട്ടോകൾക്കും വിശദാംശങ്ങൾക്കും ഒന്നിൽ തൊടൂ.",
    all: "എല്ലാം",
    search: "ഉൽപ്പന്നം തിരയൂ",
    none: "നിങ്ങൾ തിരഞ്ഞ ഉൽപ്പന്നം കണ്ടെത്തിയില്ല.",
    count: "{n} എണ്ണം",
    lowStock: "കുറച്ചെണ്ണം മാത്രം",
    inStock: "സ്റ്റോക്കുണ്ട്",
    back: "എല്ലാ ഉൽപ്പന്നങ്ങളും",
    orderThis: "ഇത് വാട്സ്ആപ്പിൽ ഓർഡർ ചെയ്യൂ",
    details: "വിശദാംശങ്ങൾ കാണൂ",
    noDescription: "വിശദാംശങ്ങൾക്കും ഇന്നത്തെ സ്റ്റോക്കിനും ഡെലിവറിക്കും വാട്സ്ആപ്പിൽ മെസേജ് ചെയ്യൂ.",
    delivery: "ശ്രദ്ധയോടെ പാക്ക് ചെയ്ത് സുരക്ഷിത കൊറിയറിൽ ഇന്ത്യയിലെവിടെയും അയയ്ക്കുന്നു.",
    outOfStock: "സ്റ്റോക്കില്ല",
    empty: "ഉൽപ്പന്നങ്ങളുടെ ലിസ്റ്റ് പുതുക്കിക്കൊണ്ടിരിക്കുന്നു. ഇന്നത്തെ സ്റ്റോക്കും വിലയും അറിയാൻ വാട്സ്ആപ്പിൽ മെസേജ് ചെയ്യൂ.",
    categories: { guppy: "ഗപ്പി", swordtail: "സ്വോർഡ്ടെയിൽ", fry: "കുഞ്ഞുങ്ങൾ", food: "മീൻ തീറ്റ" },
  },

  story: {
    kicker: "ഞങ്ങളുടെ കഥ",
    title: "തൃശൂരിലെ ഒരു കുടുംബ ഫാം",
    body: [
      "തൃശൂർ ജില്ലയിലെ മുപ്ലിയം ചെമ്പുച്ചിറയിൽ ഒരു കുടുംബം നടത്തുന്ന മത്സ്യ ഫാമാണ് Midhula Farm Hut. ഗപ്പികളും സ്വോർഡ്ടെയിലുകളും മറ്റ് അലങ്കാര, ഭക്ഷ്യ മത്സ്യങ്ങളും ഞങ്ങളുടെ സ്വന്തം കുളങ്ങളിലും ടാങ്കുകളിലും വളർത്തുന്നു.",
      "ഓരോ മീനും ഫാമിൽ തന്നെ വളർത്തുന്നു, ഓരോ ഓർഡറും കൈകൊണ്ട് പാക്ക് ചെയ്യുന്നു. അതുകൊണ്ട് ഇന്ത്യയിൽ എവിടെയായാലും മീനുകൾ ഉന്മേഷത്തോടെ നിങ്ങളിലെത്തും.",
    ],
    points: ["സ്വന്തം ഫാമിൽ ബ്രീഡ് ചെയ്തവ", "കൈകൊണ്ട് പാക്ക് ചെയ്യുന്നു", "വാട്സ്ആപ്പിലും ഇൻസ്റ്റഗ്രാമിലും ഓർഡർ"],
  },

  instagram: {
    kicker: "ഫാമിൽ നിന്ന്",
    title: "കുളക്കരയിലെ ദിവസങ്ങൾ",
    body: "പുതിയ ബാച്ചുകൾ, തീറ്റ സമയം, ഫാമിലെ ദിവസങ്ങൾ — ഞങ്ങളുടെ ഇൻസ്റ്റഗ്രാമിൽ.",
    follow: "ഇൻസ്റ്റഗ്രാമിൽ ഫോളോ ചെയ്യൂ",
    view: "ഇൻസ്റ്റഗ്രാമിൽ കാണൂ",
  },

  videos: {
    kicker: "യൂട്യൂബിൽ കാണൂ",
    title: "ഫാമിലെ കാഴ്ചകൾ",
    body: "ബ്രീഡിംഗ്, മീൻ കുഞ്ഞുങ്ങൾ, മീൻ തീറ്റ — കൂടുതലും മലയാളത്തിൽ.",
    play: "വീഡിയോ പ്ലേ ചെയ്യൂ",
    channel: "ചാനൽ സന്ദർശിക്കൂ",
    watch: "യൂട്യൂബിൽ കാണൂ",
  },

  reviews: {
    kicker: "ഉപഭോക്തൃ റിവ്യൂകൾ",
    title: "ഉപഭോക്താക്കൾ പറയുന്നത്",
    see: "റിവ്യൂ കാണൂ",
    seeAll: "എല്ലാ റിവ്യൂകളും കാണൂ",
    count: "{n} റിവ്യൂകൾ",
    overall: "{n} ഗൂഗിൾ റിവ്യൂകളിൽ നിന്ന് 5-ൽ {r} റേറ്റിംഗ്",
    stars: "5-ൽ {n} സ്റ്റാർ",
    prev: "മുമ്പത്തെ റിവ്യൂകൾ",
    next: "കൂടുതൽ റിവ്യൂകൾ",
  },

  how: {
    kicker: "എങ്ങനെ ഓർഡർ ചെയ്യാം",
    title: "നാല് എളുപ്പ വഴികൾ",
    steps: [
      { title: "ഉൽപ്പന്നങ്ങൾ തിരഞ്ഞെടുക്കൂ", text: "ഞങ്ങളുടെ മത്സ്യങ്ങളും മത്സ്യത്തീറ്റയും അക്വേറിയം ആക്സസറികളും നോക്കി ഇഷ്ടമുള്ളത് കണ്ടെത്തൂ." },
      { title: "വാട്സ്ആപ്പ് വഴി ഓർഡർ ചെയ്യൂ", text: "ഉൽപ്പന്നവും എണ്ണവും അയയ്ക്കൂ. സ്റ്റോക്കും വിലയും ഞങ്ങൾ അറിയിക്കും." },
      { title: "ശ്രദ്ധയോടെ പാക്ക് ചെയ്യുന്നു", text: "മീനുകൾ സുരക്ഷിതമായി എത്താൻ ഓരോ ഓർഡറും കൈകൊണ്ട് പാക്ക് ചെയ്യുന്നു." },
      { title: "നിങ്ങളിലേക്ക് അയയ്ക്കുന്നു", text: "സുരക്ഷിത കൊറിയറിൽ ഇന്ത്യയിലെവിടെയും എത്തിക്കുന്നു." },
    ],
  },

  visit: {
    kicker: "ഫാം സന്ദർശിക്കൂ",
    title: "നേരിട്ട് വന്ന് തിരഞ്ഞെടുക്കൂ",
    body: "കുളങ്ങൾ കാണാനും ഉൽപ്പന്നങ്ങൾ നേരിട്ട് തിരഞ്ഞെടുക്കാനും സ്വാഗതം. വരുന്നതിന് മുമ്പ് ഒരു മെസേജ് അയയ്ക്കൂ.",
    address: "വിലാസം",
    phone: "ഫോൺ",
    directions: "വഴി കാണൂ",
    map: "ഗൂഗിൾ മാപ്പിൽ തുറക്കൂ",
  },

  footer: {
    rights: "എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.",
    follow: "ഫോളോ ചെയ്യൂ",
    email: "ഇമെയിൽ",
  },
};

export const dictionaries: Record<Lang, Dictionary> = { en, ml };
