import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? "",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // The admin page at https://agro-excel.sanity.studio
  deployment: {
    appId: "htwltms2h6fvnd3f1sq4qv4b",
  },
});
