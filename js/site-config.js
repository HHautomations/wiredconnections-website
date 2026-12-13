/*
  Company details. Everything the site shows about the business is read from here,
  so changing a value in this file changes it everywhere on the page.

  Anything left empty ("" or []) is not shown at all, so nothing unconfirmed ever
  reaches a visitor. Fill a value in and it appears everywhere it belongs.
*/
window.SITE = {
  name: "WiredConnections",
  shortName: "LW",                        // the letters the cable logo spells
  phone: "+44 7783 669921",
  email: "wiredconnections@hotmail.com",
  address: "",
  area: "Wales and the Bristol area",     // used in "across <area>"
  hours: "",                              // e.g. "Open Monday to Friday, 8am to 6pm"

  // Where the enquiry form sends its message. Leave empty and the form opens the
  // visitor's own email app addressed to `email` above. Paste a form service
  // address (for example a Formspree endpoint) to have it send in the page.
  formEndpoint: "",

  // Real customer reviews only. Example of one entry:
  // { quote: "What they said, three lines at most.", name: "Full name", detail: "Homeowner, Cardiff" }
  reviews: [],

  // Only accreditations the company actually holds, as plain names.
  // Example: ["BAFE Registered", "SSAIB", "ISO 9001"]
  accreditations: []
};
