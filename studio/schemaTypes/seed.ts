import { defineField, defineType } from "sanity";

// These must match the English names in src/data/seeds.ts, which the site translates.
const kinds = ["Fruiting", "Gourds", "Beans", "Roots and stems", "Leafy"];
const areas = ["Up-country", "Low-country", "Most areas"];
const starts = ["In a nursery, then plant out", "Sow where it will grow"];

// Seeds with a drawing on the site (public/images/seeds, the slugs in src/data/seeds.ts).
// Any other seed needs a photo.
const drawings = [
  "tomato", "brinjal", "green-chilli", "capsicum", "bell-pepper", "okra", "bitter-gourd",
  "snake-gourd", "ridge-gourd", "pumpkin", "cucumber", "green-bean", "long-bean", "winged-bean",
  "carrot", "beetroot", "radish", "knol-khol", "leek", "cabbage", "lettuce", "kangkung",
  "thampala", "nivithi",
];

export const seed = defineType({
  name: "seed",
  title: "Seed",
  type: "document",
  fieldsets: [
    { name: "names", title: "Name in Sinhala and Tamil" },
    { name: "growing", title: "Growing" },
    { name: "spacing", title: "Spacing (optional)", options: { collapsible: true, collapsed: true } },
    { name: "harvest", title: "First harvest (optional)", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({
      name: "inStock",
      title: "In stock",
      description: "Switch off when sold out. The seed shows greyed out and cannot be added to a list.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "name",
      title: "Name in English",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "nameSi", title: "Sinhala", type: "string", fieldset: "names" }),
    defineField({ name: "nameTa", title: "Tamil", type: "string", fieldset: "names" }),
    defineField({
      name: "localName",
      title: "Local name in English letters",
      description: "For example Thakkali or Karavila. Shown on the English pages.",
      type: "string",
    }),
    defineField({
      name: "slug",
      title: "Web name",
      description: "Made from the English name. Do not change it after the seed is published.",
      type: "slug",
      options: { source: "name" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      description: "A clear photo of the vegetable. Needed for seeds without a drawing on the site.",
      type: "image",
      options: { hotspot: true },
      validation: (rule) =>
        rule.custom((photo, context) => {
          const slug = (context.document?.slug as { current?: string } | undefined)?.current;
          return photo || (slug && drawings.includes(slug)) ? true : "Add a photo for this seed.";
        }),
    }),
    defineField({
      name: "kind",
      title: "Kind",
      type: "string",
      options: { list: kinds, layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "area",
      title: "Grows in",
      type: "string",
      options: { list: areas, layout: "radio" },
      initialValue: "Most areas",
      validation: (rule) => rule.required(),
      fieldset: "growing",
    }),
    defineField({
      name: "start",
      title: "How to start",
      type: "string",
      options: { list: starts, layout: "radio" },
      initialValue: starts[0],
      validation: (rule) => rule.required(),
      fieldset: "growing",
    }),
    defineField({ name: "greenhouse", title: "Often grown in a greenhouse", type: "boolean", initialValue: false, fieldset: "growing" }),
    defineField({ name: "support", title: "Needs stakes, strings or a trellis", type: "boolean", initialValue: false, fieldset: "growing" }),
    defineField({ name: "spacing", title: "English", description: "For example: 2 ft between plants", type: "string", fieldset: "spacing" }),
    defineField({ name: "spacingSi", title: "Sinhala", type: "string", fieldset: "spacing" }),
    defineField({ name: "spacingTa", title: "Tamil", type: "string", fieldset: "spacing" }),
    defineField({ name: "harvest", title: "English", description: "For example: About 60 days", type: "string", fieldset: "harvest" }),
    defineField({ name: "harvestSi", title: "Sinhala", type: "string", fieldset: "harvest" }),
    defineField({ name: "harvestTa", title: "Tamil", type: "string", fieldset: "harvest" }),
    defineField({
      name: "order",
      title: "Order",
      description: "Lower numbers show first within each kind.",
      type: "number",
      initialValue: 1000,
    }),
  ],
  orderings: [
    { title: "Site order", name: "order", by: [{ field: "order", direction: "asc" }, { field: "name", direction: "asc" }] },
    { title: "Name", name: "name", by: [{ field: "name", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", kind: "kind", inStock: "inStock", media: "photo" },
    prepare: ({ title, kind, inStock, media }) => ({
      title,
      subtitle: `${kind ?? ""} · ${inStock === false ? "OUT OF STOCK" : "In stock"}`,
      media,
    }),
  },
});
