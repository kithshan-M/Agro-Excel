// Completed projects, newest first. The page, its menu link and the previews on
// other pages appear once this list has a project.
// Place names stay in English letters in every language. Titles, kinds, crops and
// sizes are translated: add new ones to src/i18n/si/pages.ts and src/i18n/ta/pages.ts.

export const projectKinds = ["Greenhouse", "Net house", "Rain shelter", "Irrigation", "Agro solar"] as const;
export type ProjectKind = (typeof projectKinds)[number];

/** The 25 districts, as they appear on the map of the projects page. */
export const districts = [
  "Ampara",
  "Anuradhapura",
  "Badulla",
  "Batticaloa",
  "Colombo",
  "Galle",
  "Gampaha",
  "Hambantota",
  "Jaffna",
  "Kalutara",
  "Kandy",
  "Kegalle",
  "Kilinochchi",
  "Kurunegala",
  "Mannar",
  "Matale",
  "Matara",
  "Monaragala",
  "Mullaitivu",
  "Nuwara Eliya",
  "Polonnaruwa",
  "Puttalam",
  "Ratnapura",
  "Trincomalee",
  "Vavuniya",
] as const;
export type District = (typeof districts)[number];

/** Photo in public/images/projects, such as "kandy-tunnel/front.jpg". */
export type ProjectPhoto = {
  file: string;
  /** What the photo shows, for people who cannot see it. */
  alt: string;
  caption?: string;
};

export type Project = {
  /** Web address: /projects/<slug>. Small letters, numbers and dashes. */
  slug: string;
  /** Left out when the kind of work is not known: the places are shown instead. */
  title?: string;
  /** Kinds of work, if known. */
  kinds: ProjectKind[];
  /** Each place worked at, in English letters, with its district. One place is one project. */
  sites: { place: string; district: District }[];
  /** Only when there were more projects than places, such as "8 projects" in three towns. */
  count?: number;
  /** Who it was built for, when it can be named. */
  client?: string;
  year: string;
  size?: string;
  crop?: string;
  /** One or two sentences. */
  summary?: string;
  /** What you did, one line per step. */
  work?: string[];
  /** With photos the project gets a page of its own. The first photo is the main one. */
  photos?: ProjectPhoto[];
  /** Two photos from the same spot, for a before and after slider. */
  compare?: { before: ProjectPhoto; after: ProjectPhoto };
  /** The customer's own words. */
  words?: { text: string; name: string };
};

const growing: ProjectKind[] = ["Irrigation", "Greenhouse", "Net house"];
const horana = "Hayleys, Horana Plantations";
const seminary = "The National Seminary of Our Lady of Lanka";
const sabaragamuwa = "University of Sabaragamuwa";

export const projects: Project[] = [
  // ---------- 2026 ----------
  {
    slug: "2026-rain-shelters-maskeliya",
    title: "Rain shelters",
    kinds: ["Rain shelter"],
    sites: [{ place: "Stockholm Estate, Maskeliya", district: "Nuwara Eliya" }],
    client: horana,
    year: "2026",
    size: "2 × 1,000 sq ft",
  },
  {
    slug: "2026-net-house-gawarawila",
    title: "Net house",
    kinds: ["Net house"],
    sites: [{ place: "Gawarawila", district: "Nuwara Eliya" }],
    client: "Horana Plantations",
    year: "2026",
    size: "2,400 sq ft",
  },
  {
    slug: "2026-greenhouse-maskeliya",
    title: "Greenhouse",
    kinds: ["Greenhouse"],
    sites: [{ place: "Stockholm Estate, Maskeliya", district: "Nuwara Eliya" }],
    client: horana,
    year: "2026",
    size: "10,000 sq ft",
  },
  {
    slug: "2026-sprinklers-pallekele",
    title: "Sprinkler irrigation",
    kinds: ["Irrigation"],
    sites: [{ place: "Pallekele", district: "Kandy" }],
    client: "Coconut Development Board",
    year: "2026",
    size: "2.5 acres",
  },
  {
    slug: "2026-drip-hasalaka",
    title: "Drip irrigation",
    kinds: ["Irrigation"],
    sites: [{ place: "Udaththawa, Hasalaka", district: "Kandy" }],
    year: "2026",
    size: "10 acres",
    crop: "Mango",
  },
  {
    slug: "2026-rain-shelters-digana",
    title: "Rain shelters",
    kinds: ["Rain shelter"],
    sites: [{ place: "Digana", district: "Kandy" }, { place: "Manikhinna", district: "Kandy" }],
    year: "2026",
    size: "2,000 sq ft",
  },
  {
    slug: "2026-irrigation-padiyathalawa",
    title: "Irrigation system",
    kinds: ["Irrigation"],
    sites: [{ place: "Padiyathalawa", district: "Ampara" }],
    year: "2026",
    size: "4 acres",
    crop: "Coconut",
  },
  {
    slug: "2026-irrigation-aralaganwila",
    title: "Irrigation system",
    kinds: ["Irrigation"],
    sites: [{ place: "Aralaganwila", district: "Polonnaruwa" }],
    year: "2026",
    size: "7 acres",
    crop: "Coconut",
  },
  {
    slug: "2026-greenhouse-ampitiya",
    title: "Greenhouse",
    kinds: ["Greenhouse"],
    sites: [{ place: "Ampitiya", district: "Kandy" }],
    client: seminary,
    year: "2026",
    size: "1,000 sq ft",
  },
  {
    slug: "2026-agro-solar-ampitiya",
    title: "Agro solar power",
    kinds: ["Agro solar"],
    sites: [{ place: "Ampitiya", district: "Kandy" }],
    client: seminary,
    year: "2026",
    size: "5,000 sq ft",
  },

  // ---------- Earlier years ----------
  {
    slug: "2025-2026",
    title: "Irrigation and greenhouses",
    kinds: ["Irrigation", "Greenhouse"],
    sites: [
      { place: "Maskeliya", district: "Nuwara Eliya" },
      { place: "Rambukkana", district: "Kegalle" },
      { place: "Manikhinna", district: "Kandy" },
      { place: "University of Colombo", district: "Colombo" },
    ],
    year: "2025–2026",
  },
  {
    slug: "2023-2024",
    title: "Irrigation and greenhouses",
    kinds: ["Irrigation", "Greenhouse"],
    sites: [
      { place: "Bibila", district: "Monaragala" },
      { place: "Naula", district: "Matale" },
      { place: "Akuramboda", district: "Matale" },
    ],
    year: "2023–2024",
  },
  {
    slug: "2021-2022",
    title: "Net house complex and irrigation system",
    kinds: ["Net house", "Irrigation"],
    sites: [{ place: sabaragamuwa, district: "Ratnapura" }],
    year: "2021–2022",
  },
  {
    slug: "2019-2020",
    title: "Irrigation, greenhouses and net houses",
    kinds: growing,
    sites: [
      { place: "Maskeliya", district: "Nuwara Eliya" },
      { place: "Ginigathena", district: "Nuwara Eliya" },
      { place: "Digana", district: "Kandy" },
      { place: "Wedaruwa", district: "Kandy" },
    ],
    year: "2019–2020",
  },
  {
    slug: "2017-2018",
    title: "Irrigation, greenhouses and net houses",
    kinds: growing,
    sites: [
      { place: "Embilipitiya", district: "Ratnapura" },
      { place: "Kurunegala", district: "Kurunegala" },
      { place: "Anamaduwa", district: "Puttalam" },
    ],
    year: "2017–2018",
  },
  {
    slug: "2015-2016",
    title: "Irrigation, greenhouses and net houses",
    kinds: growing,
    sites: [
      { place: "Kurunegala", district: "Kurunegala" },
      { place: "Gampaha", district: "Gampaha" },
      { place: "Pugoda", district: "Gampaha" },
      { place: "Monaragala", district: "Monaragala" },
    ],
    year: "2015–2016",
  },
  {
    slug: "2013-2014",
    title: "5 projects: irrigation, greenhouses and net houses",
    kinds: growing,
    sites: [
      { place: "Naula", district: "Matale" },
      { place: "Gampola", district: "Kandy" },
      { place: "Mahiyanganaya", district: "Badulla" },
    ],
    count: 5,
    year: "2013–2014",
  },
  {
    slug: "2011-2012",
    title: "8 projects: irrigation, greenhouses and net houses",
    kinds: growing,
    sites: [
      { place: "Wattegama", district: "Kandy" },
      { place: "Pallepola", district: "Matale" },
      { place: "Maskeliya", district: "Nuwara Eliya" },
    ],
    count: 8,
    year: "2011–2012",
  },
  {
    slug: "2009-2010",
    title: "Greenhouses and a net house",
    kinds: ["Greenhouse", "Net house"],
    sites: [
      { place: "Nawalapitiya", district: "Kandy" },
      { place: "Kegalle", district: "Kegalle" },
      { place: "Kurunegala", district: "Kurunegala" },
    ],
    summary: "Greenhouses in Nawalapitiya and Kegalle, and a net house in Kurunegala.",
    year: "2009–2010",
  },
  {
    slug: "2008",
    title: "Our first micro irrigation systems",
    kinds: ["Irrigation"],
    sites: [
      { place: "Pallepola", district: "Matale" },
      { place: "Nawalapitiya", district: "Kandy" },
    ],
    year: "2008",
  },
  {
    slug: "2007-2008",
    title: "Greenhouses and net houses",
    kinds: ["Greenhouse", "Net house"],
    sites: [
      { place: "Boralanda", district: "Badulla" },
      { place: "Maskeliya", district: "Nuwara Eliya" },
    ],
    year: "2007–2008",
  },
  {
    slug: "2006-2007",
    title: "10 shade net houses",
    kinds: ["Net house"],
    sites: [
      { place: "Weligalla", district: "Kandy" },
      { place: "Boralanda", district: "Badulla" },
      { place: "Kegalle", district: "Kegalle" },
    ],
    crop: "Roses and other planting material",
    count: 4,
    year: "2006–2007",
  },
  {
    slug: "2005-2006",
    title: "Greenhouse",
    kinds: ["Greenhouse"],
    sites: [{ place: sabaragamuwa, district: "Ratnapura" }],
    year: "2005–2006",
  },
  {
    slug: "2003-2004",
    title: "Greenhouse and shade net house",
    kinds: ["Greenhouse", "Net house"],
    sites: [{ place: sabaragamuwa, district: "Ratnapura" }],
    year: "2003–2004",
  },
  {
    slug: "2000-2002",
    title: "Greenhouses",
    kinds: ["Greenhouse"],
    sites: [
      { place: "Weligalla", district: "Kandy" },
      { place: "Nawalapitiya", district: "Kandy" },
    ],
    year: "2000–2002",
  },
  {
    slug: "1999-2000",
    title: "Greenhouses",
    kinds: ["Greenhouse"],
    sites: [
      { place: "Elkaduwa", district: "Matale" },
      { place: "Manikhinna", district: "Kandy" },
      { place: "Gampola", district: "Kandy" },
    ],
    year: "1999–2000",
  },
];

/**
 * How many projects an entry stands for: one per place, unless a count is given.
 * With a district, only its places count, since a count cannot be split by place.
 */
export const projectCount = (project: Project, district?: District | "") =>
  district
    ? project.sites.filter((site) => site.district === district).length
    : (project.count ?? project.sites.length);

/** Adds up the projects in a list. */
export const countProjects = (list: Project[], district?: District | "") =>
  list.reduce((sum, project) => sum + projectCount(project, district), 0);

/** The places, as one line. */
export const placesOf = (project: Project) => project.sites.map((site) => site.place).join(", ");

/** Each district once. */
export const districtsOf = (project: Project) => [...new Set(project.sites.map((site) => site.district))];

/** Where it all began, shown at the end of the roadmap. */
export const milestones = [
  { year: "1995–1997", text: "Brought greenhouses to Sri Lanka from the USA" },
  { year: "1998", text: "Started building greenhouses for individual growers" },
];
