/**
 * Business details used across the whole site. Edit them here only.
 * Contact fields left as "" are hidden until you fill them in.
 */
export const siteConfig = {
  name: "Agro Excel",
  tagline: "Greenhouses, irrigation, vegetable seeds and crop advice",
  description:
    "Agro Excel builds greenhouses and irrigation systems, sells vegetable seeds and advises growers on their crops.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    phone: "+94 71 442 6784",
    /** With country code, e.g. "+1 555 000 1234". Turns on every WhatsApp link. */
    whatsapp: "+94 71 442 6784",
    email: "",
    address: "",
    openingHours: "",
  },
};

export const navLinks = [
  { href: "/greenhouses", label: "Greenhouses" },
  { href: "/irrigation", label: "Irrigation" },
  { href: "/seeds", label: "Seeds" },
  { href: "/consulting", label: "Crop consulting" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
