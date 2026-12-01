/*
  Old Soul Coffee Co. — site settings
  -----------------------------------
  This is the one file to edit for links, contact details and hours.
  Leave a value as null (or "") until you have the real one; the site
  hides or softens anything that isn't filled in yet.
*/
window.OLD_SOUL = {
  name: "Old Soul Coffee Co.",
  tagline: "A comfortable place to think, relax, create and inspire.",

  address: {
    line1: "400 Crossing Ln, Suite 20",
    city: "Manalapan",
    state: "NJ",
    zip: "07726" // confirm
  },
  phone: "(732) 614-6369",
  email: "oldsoulcoffeeco@gmail.com",

  // Opening hours, Sunday first. Use null for a closed day.
  // Set the whole thing to null to show "Hours coming soon".
  hours: [
    { day: "Sunday",    open: null,   close: null },
    { day: "Monday",    open: "6:00", close: "18:00" },
    { day: "Tuesday",   open: "6:00", close: "18:00" },
    { day: "Wednesday", open: "6:00", close: "18:00" },
    { day: "Thursday",  open: "6:00", close: "18:00" },
    { day: "Friday",    open: "6:00", close: "18:00" },
    { day: "Saturday",  note: "Call for hours" }   // waiting on Saturday hours from the shop
  ],
  /* Example:
  hours: [
    { day: "Sunday",    open: "8:00", close: "15:00" },
    { day: "Monday",    open: "7:00", close: "17:00" },
    { day: "Tuesday",   open: "7:00", close: "17:00" },
    { day: "Wednesday", open: "7:00", close: "17:00" },
    { day: "Thursday",  open: "7:00", close: "17:00" },
    { day: "Friday",    open: "7:00", close: "18:00" },
    { day: "Saturday",  open: "8:00", close: "18:00" }
  ],
  */

  // Online ordering. Today: the SkyTab Online link. After the move: the Square Online link.
  orderUrl: "https://online.skytab.com/f79ad1d298b659714c04c9882e1aa611/order-settings",  // SkyTab for now; switch to Square Online later

  // Delivery apps shown on the Order page (remove any you don't use).
  delivery: [
    { name: "Caviar", url: null },
    { name: "DoorDash", url: null }
  ],

  // Gift cards. Today: the SkyTab (Shift4Gift) gift card shop link. After the Square switch: the Square eGift card page.
  giftCards: {
    buyUrl: null,
    balanceUrl: null
  },

  social: {
    tiktok: null,     // e.g. "https://www.tiktok.com/@oldsoulcoffeeco"
    instagram: null,  // e.g. "https://www.instagram.com/oldsoulcoffeeco"
    facebook: null    // e.g. "https://www.facebook.com/OldSoulCoffeeCo"
  },

  // Google Business Profile link ("See all reviews" and review cards point here).
  googleReviewsUrl: null,

  // What Google Maps should search for in the footer map and directions link.
  mapQuery: "Old Soul Coffee Co, 400 Crossing Ln, Manalapan Township, NJ",

  // Forms: the Google Apps Script web app URL (see apps-script/SETUP.md).
  // Until this is set, forms tell visitors to email instead.
  formEndpoint: null,

  // Pre-Order page button. Leave null to use orderUrl (SkyTab lets customers
  // choose "Schedule for later"). Set it if SkyTab gives a separate scheduled-order link.
  preorderUrl: null,

  // Events: a public Google Calendar. Until both are set, data/events.json is used.
  calendar: {
    id: null,      // e.g. "abc123@group.calendar.google.com"
    apiKey: null   // Google Cloud API key restricted to this website
  }
};
