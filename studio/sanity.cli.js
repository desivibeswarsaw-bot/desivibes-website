import { defineCliConfig } from "sanity/cli";
import { projectId, dataset } from "./sanity.config.js";
const hosted = process.env.SANITY_STUDIO_HOSTED === "1";
export default defineCliConfig({ api: { projectId, dataset }, studioHost: "desivibes", project: { basePath: hosted ? "/" : "/admin" } });
