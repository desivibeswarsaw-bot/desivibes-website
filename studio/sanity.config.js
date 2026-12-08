import { defineConfig, buildLegacyTheme } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemas/index.js";

export const projectId = "kkp3crlc";
export const dataset = "production";

// Black & Gold to match the website
const theme = buildLegacyTheme({
  "--black": "#0a0a0a", "--white": "#f5f1e6",
  "--gray": "#8a8270", "--gray-base": "#8a8270",
  "--component-bg": "#0f0f0f", "--component-text-color": "#f5f1e6",
  "--brand-primary": "#d4af37",
  "--default-button-color": "#5a5547", "--default-button-primary-color": "#d4af37",
  "--default-button-success-color": "#3f9b5b", "--default-button-warning-color": "#e0a526", "--default-button-danger-color": "#c4473a",
  "--state-info-color": "#d4af37", "--state-success-color": "#3f9b5b", "--state-warning-color": "#e0a526", "--state-danger-color": "#c4473a",
  "--main-navigation-color": "#000000", "--main-navigation-color--inverted": "#f3d27a",
  "--focus-color": "#f3d27a"
});

const S_ITEMS = [
  ["upcomingEvent", "🎟️ Upcoming events"],
  ["pastEvent", "📅 Past events"],
  ["galleryPhoto", "📸 Gallery"],
  ["artist", "🎧 Artists & DJs"],
  ["supplier", "🔊 Service providers"],
  ["serviceCategory", "🗂️ Service types"],
  ["eventPackage", "✨ Event planning packages"],
  ["sponsor", "🤝 Sponsors & partners"],
  ["testimonial", "💬 Guest reviews"],
  ["instagramPost", "📱 Instagram on homepage"],
  ["bookingEnquiry", "📩 Booking enquiries"],
  ["socialLink", "🔗 Social links"]
];

export default defineConfig({
  name: "desivibes",
  title: "Desi Vibes Admin",
  projectId, dataset,
  basePath: process.env.SANITY_STUDIO_HOSTED === "1" ? "/" : "/admin",
  theme,
  plugins: [structureTool({
    title: "Content",
    structure: (S) => S.list().title("Desi Vibes").items(S_ITEMS.flatMap(([type, title], i) => {
      const item = S.documentTypeListItem(type).title(title);
      return i === 10 ? [S.divider(), item] : [item];
    }))
  })],
  schema: { types: schemaTypes },
  document: {
    // Only these lists get a "+" create button in the menu bar
    newDocumentOptions: (prev) => prev.filter((t) => t.templateId !== "socialLink")
  }
});
