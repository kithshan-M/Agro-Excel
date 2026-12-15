import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";

export default defineConfig({
  name: "default",
  title: "Agro Excel",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Agro Excel")
          .items([
            S.documentTypeListItem("seed").title("All seeds"),
            S.listItem()
              .title("Out of stock")
              .child(
                S.documentList()
                  .title("Out of stock")
                  .schemaType("seed")
                  .filter('_type == "seed" && inStock == false'),
              ),
            S.divider(),
            S.documentTypeListItem("projectPhoto").title("Project photos"),
          ]),
    }),
    // Lets developers try queries. Admins can ignore it.
    visionTool(),
  ],
  schema: { types: schemaTypes },
});
