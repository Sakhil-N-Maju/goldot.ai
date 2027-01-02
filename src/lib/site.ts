// Everything the site says about GOLDOT.AI lives here.
// Hard rule from claude/proposal-standard.md: never add "Pvt Ltd", "Inc", "LLP",
// "Registered Office", a CIN or any registration number.

export const SITE = {
  name: "GOLDOT.AI",
  email: "goldot.ai.solutions@gmail.com",
  phone: "+91 85909 55502",
  phoneHref: "tel:+918590955502",
  place: "Ernakulam, Kerala, India",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  title: "GOLDOT.AI: websites, CRMs, automations and branding",
  description:
    "GOLDOT.AI is a studio in Ernakulam, Kerala. We design and build websites, set up CRMs, automate the work between them, and do branding.",
} as const;

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/team", label: "Team" },
] as const;

/**
 * The second section of the home page. Every number must be true and checkable.
 * When there are more clients, put the count first: { n: 5, unit: "", label: ["Clients", "served"] }.
 * For your own photo, save a portrait picture and change `img` (see README).
 */
export const ABOUT = {
  img: "sign",
  alt: "The GOLDOT.AI mark as a tall black sign on a green hill, with a gold ball for its dot.",
  body: "We’re a studio in Ernakulam, Kerala. You talk to the people who build your system, you see the price in writing before anything starts, and the finished work is yours after the final payment.",
  numbers: [
    { n: 30, unit: "", label: ["Days of free", "bug fixes"] },
    { n: 2, unit: "", label: ["Rounds of changes", "per design phase"] },
    { n: 50, unit: "%", label: ["To start, the rest", "on delivery"] },
  ],
} as const;

/** The big line beside it. Lights up word by word as you scroll. */
export const STORY = "GOLDOT.AI turns your website, CRM and automations into one system, so every enquiry is answered, saved and followed up.";

export const SERVICES = [
  { id: "web", title: "Websites", body: "Company sites, online shops and web apps. Designed for your business from a blank page, and built to be quick on a phone.", list: ["Design and copy", "Shops and payments", "Customer logins"], fits: "Your business has no website, or has one that nobody enquires through.", extra: ["Pages planned around what visitors come to do", "Razorpay or another payment gateway", "Enquiry forms that reach your inbox or CRM", "A handover guide in plain English"] },
  { id: "crm", title: "CRMs", body: "Every lead, quote and invoice in one place, arranged around the way you already sell. You can see who is waiting and who has gone quiet.", list: ["Leads and follow-ups", "Quotes and invoices", "Your team's own logins"], fits: "Your customers live in a notebook, a spreadsheet and three different chats.", extra: ["Stages named the way you already talk about a sale", "Quotes and invoices made from the same record", "A view of who is waiting for a reply", "A login for each person on your team"] },
  { id: "flow", title: "Automations", body: "Enquiries, reminders and paperwork move between your website, WhatsApp, email and CRM without anyone retyping them.", list: ["Enquiry and booking assistants", "Invoices and reminders", "Reports and data entry"], fits: "Somebody spends part of every morning copying messages from one place to another.", extra: ["Works with the tools you already use", "Anything sent to a customer can wait for your approval", "AI where it helps, plain rules where it doesn’t", "A 30-day bug\u2060-\u2060fix warranty"] },
  { id: "brand", title: "Branding", body: "A logo, colours, type and the files to use them, so your website, invoices and packaging look like one business.", list: ["Logo and colours", "Cards, packaging and print", "A guide you can follow"], fits: "Your sign, your invoices and your Instagram look like three different businesses.", extra: ["Logo files for screen and print", "A colour and type set that works together", "Cards, packaging or social templates", "A short guide so it stays consistent"] },
] as const;

/** Our featured project. Everything here can be seen on their live website. */
export const PROJECT = {
  client: "Humynex Robotics",
  href: "https://www.humynexrobotics.in",
  line: "A robotics company in Kalady, Kerala. We designed and built one website where their customers can buy parts, book a robot for an event and price a 3D print.",
  facts: [["Client", "Humynex Robotics"], ["Based in", "Kalady, Kerala"], ["We did", "Website design and build"]],
  parts: [
    { img: "parts", url: "humynexrobotics.in/shop", title: "A parts shop", body: "Boards, motors, sensors and kits with search, categories and a cart. Orders are paid through Razorpay." },
    { img: "rentals", url: "humynexrobotics.in/rentals", title: "Robot rentals", body: "Event organisers pick their dates and pay the rent and a refundable deposit online. Each robot has a 3D model you can turn around." },
    { img: "print", url: "humynexrobotics.in/print", title: "Instant 3D-print quotes", body: "Drop in a model, choose the material and finish, and the price updates as you go." },
  ],
} as const;

/**
 * Their testimonial. Fill in `quote`, `person` and `role` with their own approved words
 * and it appears on the Work page. Until then nothing is shown.
 */
export const TESTIMONIAL: { quote: string; person: string; role: string } = { quote: "", person: "", role: "" };

/** The team page. Put a square photo in public/team and its path in `photo` (for example "team/nima.webp"). `links` takes LinkedIn, GitHub and so on. */
export const TEAM: { name: string; role: string; photo: string; about: string; facts: string[]; links: { label: string; href: string }[] }[] = [
  {
    name: "Sakhil N Maju",
    role: "Founder",
    photo: "",
    about: "Started GOLDOT.AI. Built the front end of AstroBiomers, our team’s entry for NASA Space Apps 2025.",
    facts: [
      "Final-year B.Tech student, Computer Science (AI), Adi Shankara Institute of Engineering and Technology",
      "Selected to present HEARIZON at the pre-incubation workshop at EY GDS, Kakkanad",
    ],
    links: [],
  },
  {
    name: "Nima Fathima",
    role: "Co-founder",
    photo: "",
    about: "Built the backend and the database of AstroBiomers, and works on language and emotion models.",
    facts: [
      "Final-year B.Tech student, Computer Science (AI), Adi Shankara Institute of Engineering and Technology",
      "Qualified GATE 2026 in Data Science and AI",
      "First place, Tink Her Hack 4.0",
      "Second place, SIGN2SOUND, IEEE Signal Processing Society Kerala Chapter",
      "Infosys Springboard internship in AI",
    ],
    links: [],
  },
];

/** Student and hackathon work, most of it with bigger teams. It is not client work, and the page says so. */
export const TOGETHER = [
  { name: "AstroBiomers", what: "A searchable map of space-biology research, for NASA Space Apps 2025" },
  { name: "SignetAid", what: "Translation between Indian Sign Language and speech that carries the emotion across" },
  { name: "HEARIZON", what: "An audiobook platform that adapts to the listener, for accessible education" },
  { name: "Artisan", what: "A marketplace for craftspeople with AI built in, first made for an AWS hackathon" },
  { name: "Home automation", what: "An Android app that talks to our own ESP8266 hardware" },
] as const;

export const STEPS = [
  { title: "We talk it through", body: "A call or a short email is enough. Tell us what you want, and what gets in the way today." },
  { title: "You get it in writing", body: "One proposal with the scope, the dates and the price, and an agreement in plain English. Half the fee starts the work." },
  { title: "We build, you steer", body: "Progress updates as we go. Websites get two rounds of changes in each design phase." },
  { title: "You take the keys", body: "Files, accounts and a guide are handed over on final payment. Websites and automations carry a 30-day bug\u2060-\u2060fix warranty." },
] as const;

export const QUESTIONS = [
  { q: "Do we own what you build?", a: "Yes. Once the final payment clears, the finished work, custom code and design files are yours. We keep our own reusable components and tools." },
  { q: "What does the AI cost to run?", a: "Model, API, hosting and payment-gateway fees are charged to you at cost. The ones your project needs are listed in the proposal, so you see them before you sign." },
  { q: "How long will it take?", a: "It depends on the scope, so we don't quote a standard time. Your proposal has a dated timeline, phase by phase." },
  { q: "What if we change our minds?", a: "Refining something we agreed is a revision, and it's included. Adding or replacing something is a change request: we quote it first and start only when you approve." },
  { q: "Do you only work in Kerala?", a: "No. We're based in Ernakulam and work remotely, so it doesn't matter where you are." },
] as const;

export const CALL = "A free strategy call";
export const NEEDS = ["A website", "A CRM", "An automation", "Branding", CALL, "Not sure yet"] as const;
