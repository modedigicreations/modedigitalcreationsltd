/**
 * Site content. Marketing copy lives here (not in the database) so pages can be
 * pre-rendered. The blog is the only database-backed content.
 */

export const company = {
  name: "MODE Digital Creations Limited",
  shortName: "MODE Digital Creations",
  rc: "RC 1694456",
  tagline: "Digital products and skills that move Nigeria forward.",
  description:
    "MODE Digital Creations Limited is a Port Harcourt technology company. We build software products for schools, hospitals, law firms, businesses and consumers, offer web development, hosting and AI solutions, and train the next generation of Nigerian tech talent.",
  phone: "+234 806 518 0018",
  phoneHref: "tel:+2348065180018",
  whatsappHref: "https://wa.me/2348065180018",
  email: "info@modedigitalcreations.ng",
  address: "No. 5 Ordu Street, Rumuola/Stadium Link Road, Port Harcourt, Rivers State, Nigeria.",
  mapHref: "https://www.google.com/maps/search/?api=1&query=5+Ordu+Street+Rumuola+Port+Harcourt",
  social: [
    { label: "Facebook", href: "https://www.facebook.com/modedigitalcreationslimited" },
    { label: "Instagram", href: "https://www.instagram.com/modedigitalcreationslimited/" },
    { label: "WhatsApp", href: "https://wa.me/2348065180018" },
  ],
  vision:
    "We aspire to maintain the highest level of quality services so as to remain top of mind at all times.",
  mission:
    "To provide digital skills training, professional web hosting, domain registration, web development, digital marketing and publications through a disciplined, smart-looking and well-equipped workforce with quick response capability, relying on continuous training and a leading and learning culture so that our customers get good value for their money.",
  values: [
    { title: "Integrity", body: "We do what we say, price honestly and protect the data people trust us with." },
    { title: "Vigilance", body: "Security, uptime and quality are watched continuously, not checked once." },
    { title: "Helpfulness", body: "Real people answer, and we stay with customers after launch day." },
  ],
};

export type Sector = "Education" | "Business & Finance" | "Health & Legal" | "Media & Lifestyle";
export const sectors: Sector[] = ["Education", "Business & Finance", "Health & Legal", "Media & Lifestyle"];

export type Product = {
  slug: string;
  name: string;
  domain: string;
  url: string;
  sector: Sector;
  tagline: string;
  summary: string;
  audience: string;
  features: string[];
  image: string;
  /** True when the image is a real screenshot of the product. */
  screenshot: boolean;
  /** Overrides the default alt text for `image`. */
  imageAlt?: string;
  /** Campaign flyers and other promotional images, shown in full on the product page. */
  gallery?: { src: string; alt: string; width: number; height: number }[];
  accent: string;
};

export const products: Product[] = [
  {
    slug: "modeschools",
    name: "Modeschools",
    domain: "app.modeschools.com",
    url: "https://app.modeschools.com",
    sector: "Education",
    tagline: "Run your school like a software company.",
    summary:
      "School management that brings fees and billing, exams and CBT, attendance, communication and AI lesson planning into one secure platform, with every school fully isolated.",
    audience: "Private and public schools, proprietors, bursars and teachers",
    features: [
      "Fees, invoices and Naira payments with receipts",
      "Results, report cards and CBT examinations",
      "ID-card and phone attendance with parent alerts",
      "AI lesson plans for teachers",
      "Parent app, transport and hostel management",
    ],
    image: "/images/products/modeschools.webp",
    screenshot: true,
    gallery: [
      {
        src: "/images/promos/modeschools-smarter-system.webp",
        alt: "Modeschools flyer: Your school deserves a smarter system. Fees and online payments, exams, CBT and results, school and parent communication, admissions and student records, AI lesson planner, transport and hostel.",
        width: 1127,
        height: 1600,
      },
      {
        src: "/images/promos/modeschools-modern-school.webp",
        alt: "Modeschools flyer: Built for the modern school. Tools for nursery, primary and secondary schools to simplify operations and take control.",
        width: 1400,
        height: 1074,
      },
      {
        src: "/images/promos/modeschools-digital-ecosystem.webp",
        alt: "Modeschools flyer: The modern school is no longer just a building, it is a digital ecosystem. Student, fees, exams and lesson management.",
        width: 750,
        height: 900,
      },
    ],
    accent: "#2563eb",
  },
  {
    slug: "modecbt",
    name: "ModeCBT",
    domain: "modecbt.com",
    url: "https://modecbt.com",
    sector: "Education",
    tagline: "Practise smarter for WAEC, JAMB, NECO and GCE.",
    summary:
      "A computer-based test practice platform for Nigerian students, with thousands of past questions, timed mock exams, progress tracking and game-style streaks and challenges.",
    audience: "Secondary school students, parents and schools",
    features: [
      "Thousands of past questions by subject and topic",
      "Timed mock exams that feel like the real CBT",
      "Scores, weak-topic analysis and progress over time",
      "XP, streaks, leaderboards and friendly duels",
      "School and enterprise plans",
    ],
    image: "/images/products/modecbt-campaign.webp",
    screenshot: false,
    imageAlt: "ModeCBT campaign: Clock it like a pro. Get familiar with computer-based testing before the real thing.",
    gallery: [
      {
        src: "/images/promos/modecbt-clock-it.webp",
        alt: "ModeCBT flyer: Clock it like a pro. Prepare, practise and perform for JAMB, WAEC and NECO. Practise past questions, improve speed and time management, get comfortable with CBT exams, find weak areas and learn with AI.",
        width: 864,
        height: 1080,
      },
    ],
    accent: "#16a34a",
  },
  {
    slug: "mode-coders-club",
    name: "Mode Coders Club",
    domain: "modecodersclub.org",
    url: "https://modecodersclub.org",
    sector: "Education",
    tagline: "Learn to code. Build cool stuff. Flex it.",
    summary:
      "A coding club for young learners and curious minds: beginner-friendly courses, real projects, a supportive community and verified certificates, plus a free reading, writing and maths tutor.",
    audience: "Children, teenagers, schools and parents",
    features: [
      "Courses in HTML, Python, JavaScript, data and AI",
      "Project-based learning with real portfolios",
      "Verified certificates learners can share",
      "Free reading, writing and maths tutor",
      "Programmes for schools",
    ],
    image: "/images/products/modecodersclub.webp",
    screenshot: true,
    accent: "#7c3aed",
  },
  {
    slug: "modequest",
    name: "ModeQuest: Naija",
    domain: "modequest.stream",
    url: "https://modequest.stream",
    sector: "Education",
    tagline: "The Naija life game that makes you street-smart.",
    summary:
      "A free browser life-simulation set in 19 real Nigerian cities. Players grow their money, dodge scams and start coding, and every win is a skill they keep. Built for schools with teacher-managed classes.",
    audience: "Learners aged 13 and up, teachers and schools",
    features: [
      "19 real Nigerian cities, from Lagos to Yenagoa",
      "Budgeting, inflation, saving and investing",
      "Scam awareness and digital safety",
      "Coding logic built into the gameplay",
      "Teacher classes, assignments and progress",
    ],
    image: "/images/products/modequest.webp",
    screenshot: true,
    accent: "#0ea5e9",
  },
  {
    slug: "modebooks",
    name: "Modebooks",
    domain: "modebooks.org",
    url: "https://modebooks.org",
    sector: "Education",
    tagline: "Enlightening minds, transforming destinies.",
    summary:
      "An online bookstore and digital library for readers, students and authors, with fast online payment, delivery of print books and a growing catalogue of e-books.",
    audience: "Readers, students, schools and authors",
    features: [
      "Print books and e-books in one store",
      "Secure online payment",
      "Express delivery of print orders",
      "Publishing support for authors",
    ],
    image: "/images/products/modebooks.webp",
    screenshot: false,
    accent: "#b91c1c",
  },
  {
    slug: "mode-money",
    name: "MODE Money",
    domain: "modemoney.org",
    url: "https://modemoney.org",
    sector: "Business & Finance",
    tagline: "Fund your wallet. Shop anywhere. Get paid back instantly.",
    summary:
      "A digital wallet and merchant loyalty network. Customers pay partner businesses and pay bills from their wallet and earn instant Naira cashback and loyalty points; merchants get repeat customers.",
    audience: "Shoppers, merchants, supermarkets and developers",
    features: [
      "Wallet funding and bill payments",
      "Instant cashback and tiered loyalty points",
      "QR and NUBAN checkout at partner stores",
      "Savings pots and group savings",
      "Merchant dashboard and developer API",
    ],
    image: "/images/products/modemoney.webp",
    screenshot: true,
    accent: "#1d4ed8",
  },
  {
    slug: "modeshare",
    name: "Modeshare",
    domain: "modeshare.net",
    url: "https://modeshare.net",
    sector: "Business & Finance",
    tagline: "Scale socials, acquire leads and bill clients in one place.",
    summary:
      "An AI growth suite for agencies and businesses: schedule posts to Facebook, LinkedIn and X, design carousels, run B2B cold outreach and send multi-currency invoices from one dashboard.",
    audience: "Marketing agencies, creators and growing businesses",
    features: [
      "Social scheduling for Facebook, LinkedIn and X",
      "Carousel and post design studio",
      "B2B lead discovery and cold outreach",
      "Multi-currency invoicing",
      "AI writing assistance",
    ],
    image: "/images/products/modeshare.webp",
    screenshot: true,
    accent: "#2563eb",
  },
  {
    slug: "modewebhost",
    name: "Modewebhost",
    domain: "modewebhost.com.ng",
    url: "https://modewebhost.com.ng",
    sector: "Business & Finance",
    tagline: "Affordable, secure web hosting in Nigeria.",
    summary:
      "Web hosting, WordPress hosting, business email and domain registration for Nigerian businesses, with free migrations and a team that also designs and builds websites.",
    audience: "Small businesses, schools, churches, NGOs and developers",
    features: [
      "Shared and WordPress hosting",
      "Business email hosting",
      ".ng and international domain registration",
      "Free website migrations",
      "Website design and development",
    ],
    image: "/images/products/modewebhost.webp",
    screenshot: true,
    accent: "#dc2626",
  },
  {
    slug: "medvitals",
    name: "Medvitals",
    domain: "medvitals.net",
    url: "https://medvitals.net",
    sector: "Health & Legal",
    tagline: "One platform for every department of your hospital.",
    summary:
      "An encrypted hospital and clinic management system: patient records, consultations, laboratory, pharmacy, billing, procurement, staff and compliance share the same secure data, across multiple branches.",
    audience: "Hospitals, clinics, laboratories and pharmacies",
    features: [
      "Electronic medical records and consultations",
      "Laboratory requests, results and pharmacy",
      "Billing, HMO claims and payments",
      "Procurement, staff rosters and compliance",
      "Patient portal and multi-branch reporting",
    ],
    image: "/images/products/medvitals.webp",
    screenshot: true,
    accent: "#0284c7",
  },
  {
    slug: "legalos",
    name: "LegalOS",
    domain: "legabriefcase.org",
    url: "https://legabriefcase.org",
    sector: "Health & Legal",
    tagline: "Run your whole practice in one secure workspace.",
    summary:
      "Practice management for Nigerian law firms, company secretaries and in-house teams: court diary, client account, fee notes, s.84 certificates and court bundles, electronic signatures and a client portal.",
    audience: "Law firms, company secretaries and in-house legal teams",
    features: [
      "Court diary with deadline reminders",
      "Client account and fee notes",
      "s.84 certificates and court bundles",
      "Electronic signatures and client portal",
      "CAC secretarial and conflict checks",
    ],
    image: "/images/products/legalos.webp",
    screenshot: true,
    accent: "#1e3a8a",
  },
  {
    slug: "daily-media-ng",
    name: "Daily Media NG",
    domain: "dailymediang.com",
    url: "https://dailymediang.com",
    sector: "Media & Lifestyle",
    tagline: "We don't only inform, we transform.",
    summary:
      "Our digital media outlet, publishing educative, well-researched news, technology stories, business guides and do-it-yourself content.",
    audience: "Readers across Nigeria and the diaspora, and advertisers",
    features: [
      "News, technology and business stories",
      "Guides and DIY content",
      "Sponsored content and advertising",
    ],
    image: "/images/products/dailymediang.webp",
    screenshot: false,
    accent: "#991b1b",
  },
  {
    slug: "modecreatives",
    name: "Modecreatives",
    domain: "modecreatives.com",
    url: "https://modecreatives.com",
    sector: "Media & Lifestyle",
    tagline: "Inspirational T-shirts and hoodies.",
    summary:
      "Our apparel brand: T-shirts and hoodies with inspiring, motivational designs, plus custom branded merchandise for events, schools and teams.",
    audience: "Individuals, churches, schools, events and companies",
    features: ["Original motivational designs", "T-shirts and hoodies", "Custom branded merchandise"],
    image: "/images/products/modecreatives.webp",
    screenshot: false,
    accent: "#dc2626",
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export type Initiative = { name: string; description: string; href: string; logo?: string };

export const initiatives: Initiative[] = [
  {
    name: "BIAB",
    description: "Business-in-a-box: business and marketing consultancy for Nigerian and African small businesses.",
    href: "https://biabng.com",
  },
  {
    name: "DADACC",
    description: "Dream Alive Drug Abuse Campaign Club: youth advocacy against drug abuse in schools and communities.",
    href: "https://dadacc.com.ng",
    logo: "/images/logos/dadacc.png",
  },
  {
    name: "Modedigischool",
    description: "Practical training in in-demand tech skills for young people and career changers.",
    href: "https://modedigischool.com",
  },
];

export type Service = {
  slug: string;
  title: string;
  short: string;
  body: string;
  points: string[];
  illustration: "code" | "server" | "class" | "ai";
  relatedProducts: string[];
};

export const services: Service[] = [
  {
    slug: "web-and-app-development",
    title: "Web & app development",
    short: "Websites, web apps and mobile apps built to be fast, secure and easy to run.",
    body:
      "We design and build company websites, e-commerce stores, portals and custom web and mobile applications. The same team builds our own products, so you get the engineering practices behind platforms used by schools, hospitals and law firms.",
    points: [
      "Company websites and online stores",
      "Custom web applications and dashboards",
      "Android and iOS apps",
      "Payment integration (Paystack and others)",
      "Maintenance and support plans",
    ],
    illustration: "code",
    relatedProducts: ["modewebhost"],
  },
  {
    slug: "hosting-and-domains",
    title: "Hosting & domains",
    short: "Reliable hosting, business email and domain registration through Modewebhost.",
    body:
      "Get your business online with affordable hosting in Nigeria. We register .ng and international domains, set up business email, migrate your existing site for free and keep it backed up and secure.",
    points: [
      "Shared and WordPress hosting",
      "Business email on your own domain",
      ".com.ng, .ng and international domains",
      "SSL certificates and backups",
      "Free migration from your current host",
    ],
    illustration: "server",
    relatedProducts: ["modewebhost"],
  },
  {
    slug: "digital-skills-training",
    title: "Digital skills training",
    short: "Hands-on tech training for individuals, schools and organisations.",
    body:
      "From coding clubs for children to AI and digital-marketing workshops for staff, we teach practical skills with real projects. Programmes run in person in Port Harcourt, in schools, and online.",
    points: [
      "Coding for children and teenagers",
      "Web development and data skills",
      "AI tools for work and teaching",
      "Digital marketing and content creation",
      "Corporate and school programmes",
    ],
    illustration: "class",
    relatedProducts: ["mode-coders-club", "modequest"],
  },
  {
    slug: "ai-and-digital-marketing",
    title: "AI solutions & digital marketing",
    short: "Practical AI automation and marketing that brings in customers.",
    body:
      "Our AI team builds assistants, document processing and workflow automation that fit how your business already works. Our marketing team plans campaigns, manages social media and builds your brand.",
    points: [
      "AI assistants and chatbots",
      "Document and data automation",
      "Social media management",
      "Brand identity and content",
      "Campaign strategy and reporting",
    ],
    illustration: "ai",
    relatedProducts: ["modeshare"],
  },
];

export type TeamMember = { name: string; role: string; bio: string; photo?: string };

export const team: TeamMember[] = [
  {
    name: "Davids Ogan",
    role: "MD/CEO",
    bio:
      "Davids Ogan is an entrepreneur and leader with a passion for technology and innovation. With a background in Business Administration and creative writing (B.Sc. and Mini-MBA), he has founded several start-ups and has a track record of spotting market opportunities and building high-performing teams to deliver them.",
    photo: "/images/team/davids-ogan.webp",
  },
  {
    name: "Olumide Ero-Phillips C.S",
    role: "Project Director/Operations",
    bio:
      "An entrepreneur at heart and the driving force behind several successful enterprises spanning the public and private sectors of the Nigerian economy, known for disciplined pursuit of excellence.",
    photo: "/images/team/olumide-ero-phillips.webp",
  },
  {
    name: "Tari Meli",
    role: "Business Developer",
    bio:
      "A business development manager with over a decade of experience driving revenue growth and building strategic partnerships across industries, focused on new opportunities and long-term client relationships.",
  },
  {
    name: "Emmanuel Bassey Joe",
    role: "Head, AI Development",
    bio:
      "Leads MODE's AI team: research, development and delivery of AI-driven tools and automation across our products and client work, mentoring junior developers and setting how we use AI responsibly.",
  },
  {
    name: "Nwabueze Okemini Wisdom",
    role: "Web Developer",
    bio:
      "A graduate of Electrical/Electronics Engineering Technology (distinction) with strong analytical and programming skills, and experience with generative AI tools and prompt engineering.",
    photo: "/images/team/nwabueze-okemini.webp",
  },
  {
    name: "Obawharhe Nelson-Jnr Gbagbeke",
    role: "Web Designer (Freelance)",
    bio: "A web designer and developer affiliated with MODE, and a Mass Communication graduate with a knack for technology.",
  },
];

export type Testimonial = { quote: string; name: string; role: string };

// Carried over from the previous website. Confirm these are real before launch.
export const testimonials: Testimonial[] = [
  {
    quote:
      "Their digital skills training and web hosting transformed our business. Our new website is fantastic, and their marketing boosted our visibility!",
    name: "David Blessing",
    role: "Product Manager",
  },
  {
    quote: "The training enhanced my skills significantly. Their marketing strategies increased our sales!",
    name: "Marvelous James",
    role: "Marketing Manager",
  },
  {
    quote:
      "Their web development services revamped my website beautifully. It's now more appealing and user-friendly, attracting more clients!",
    name: "Ella Adeyemi",
    role: "Graphic Designer",
  },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Where are you located?",
    a: "Our office is at No. 5 Ordu Street, Rumuola/Stadium Link Road, Port Harcourt, Rivers State. We work with clients across Nigeria and abroad.",
  },
  {
    q: "Can you build a product like yours for my organisation?",
    a: "Yes. Tell us what you need on the contact page. We often start from one of our existing platforms and adapt it, which is faster and cheaper than starting from scratch.",
  },
  {
    q: "How do I get support for one of your products?",
    a: "Each product has its own support channel inside the app. You can also call or WhatsApp us on +234 806 518 0018, or email info@modedigitalcreations.ng.",
  },
  {
    q: "Do you train schools and companies?",
    a: "Yes. We run coding clubs in schools and tailored training for staff, in person in Port Harcourt or online.",
  },
];

export const stats = [
  { value: `${products.length}`, label: "Live products" },
  { value: "4", label: "Sectors served" },
  { value: "19", label: "Cities in ModeQuest" },
  { value: "24/7", label: "Support" },
];
