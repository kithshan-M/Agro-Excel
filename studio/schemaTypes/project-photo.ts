import { defineField, defineType } from "sanity";
// The projects come from the website's own list, so the choices always match it.
// After adding a project there, run "npm run deploy" in this folder to update the list.
import { placesOf, projects } from "../../src/data/projects";

const projectChoices = projects.map((project) => ({
  title: `${project.year} · ${project.title ?? placesOf(project)} · ${placesOf(project)}`,
  value: project.slug,
}));

export const projectPhoto = defineType({
  name: "projectPhoto",
  title: "Project photo",
  type: "document",
  fieldsets: [
    { name: "alt", title: "What the photo shows, in Sinhala and Tamil (optional)", options: { collapsible: true, collapsed: true } },
    { name: "caption", title: "Caption (optional)", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({
      name: "photo",
      title: "Photo",
      description: "A landscape photo, 1600 pixels wide or more. Ask the customer before showing their land.",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "project",
      title: "Project (optional)",
      description: "Leave empty for a general photo of our work. It still shows in the Photos section.",
      type: "string",
      options: { list: projectChoices },
    }),
    defineField({
      name: "alt",
      title: "What the photo shows",
      description: "One short line in English, for people who cannot see the photo. For example: Finished greenhouse with young tomato plants.",
      type: "string",
      validation: (rule) => rule.required().max(160),
    }),
    defineField({ name: "altSi", title: "Sinhala", type: "string", fieldset: "alt" }),
    defineField({ name: "altTa", title: "Tamil", type: "string", fieldset: "alt" }),
    defineField({ name: "caption", title: "English", type: "string", fieldset: "caption" }),
    defineField({ name: "captionSi", title: "Sinhala", type: "string", fieldset: "caption" }),
    defineField({ name: "captionTa", title: "Tamil", type: "string", fieldset: "caption" }),
    defineField({
      name: "main",
      title: "Main photo of the project",
      description: "Only for photos of a project: shown first, and on the project's card.",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "role",
      title: "Before and after",
      description: "Only for photos of a project. For a before and after slider, add one photo marked Before and one marked After, taken from the same spot.",
      type: "string",
      options: {
        list: [
          { title: "Before the work", value: "before" },
          { title: "After the work", value: "after" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "order",
      title: "Order",
      description: "Lower numbers show first.",
      type: "number",
      initialValue: 100,
    }),
  ],
  orderings: [
    { title: "Project", name: "project", by: [{ field: "project", direction: "desc" }, { field: "order", direction: "asc" }] },
  ],
  preview: {
    select: { alt: "alt", project: "project", media: "photo", main: "main", role: "role" },
    prepare: ({ alt, project, media, main, role }) => {
      const found = projects.find((each) => each.slug === project);
      const name = found ? `${found.year} · ${found.title ?? placesOf(found)}` : "General photo";
      const marks = [main ? "Main" : "", role === "before" ? "Before" : role === "after" ? "After" : ""].filter(Boolean);
      return { title: alt || "Photo", subtitle: [name, ...marks].join(" · "), media };
    },
  },
});
