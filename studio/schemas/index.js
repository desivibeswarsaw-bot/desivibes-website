// Desi Vibes content types. Field names match the old Wix CMS so the website code keeps working.
import { defineType, defineField, defineArrayMember } from "sanity";

const rich = (name, title, description) => defineField({
  name, title, description, type: "array",
  of: [defineArrayMember({
    type: "block",
    styles: [{ title: "Normal", value: "normal" }, { title: "Heading", value: "h3" }],
    lists: [{ title: "Bullets", value: "bullet" }, { title: "Numbers", value: "number" }],
    marks: {
      decorators: [{ title: "Bold", value: "strong" }, { title: "Italic", value: "em" }],
      annotations: [{ name: "link", type: "object", title: "Link", fields: [{ name: "href", type: "url", title: "Web address", validation: (r) => r.uri({ scheme: ["http", "https", "mailto", "tel"] }) }] }]
    }
  })]
});
const pic = (name, title, description) => defineField({ name, title, description, type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string", title: "Short description (for Google)" }] });
const photos = (name = "photos", title = "Photo gallery") => defineField({
  name, title, type: "array", description: "Drag many photos in at once. Drag to change the order.",
  of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [{ name: "caption", type: "string", title: "Caption" }] })],
  options: { layout: "grid" }
});
const slug = (source = "title") => defineField({ name: "slug", title: "Web address name", type: "slug", options: { source, maxLength: 80 }, description: "Click Generate. Used in the page link." });
const hidden = defineField({ name: "hidden", title: "Hide from website", type: "boolean", initialValue: false, description: "Turn on to keep this saved but not show it on the site." });
const featured = defineField({ name: "featured", title: "Show on homepage (featured)", type: "boolean", initialValue: false });
const position = defineField({ name: "position", title: "Order number", type: "number", description: "Smaller numbers show first." });
const tags = (name, title, list) => defineField({ name, title, type: "array", of: [{ type: "string" }], options: list ? { list, layout: "tags" } : { layout: "tags" } });
// Set by Claude's content scripts: new items wait as "preview only" until the owner says go live.
const staging = [defineField({ name: "previewOnly", type: "boolean", hidden: true }), defineField({ name: "replaces", type: "string", hidden: true })];
const videos = defineField({ name: "videoUrls", title: "Video links (YouTube, Instagram, Facebook)", type: "array", of: [{ type: "url" }] });

export const upcomingEvent = defineType({
  name: "upcomingEvent", title: "Upcoming events", type: "document",
  description: "Events created in Fienta show on the site automatically. Add one here only to change its poster or add extra details.",
  groups: [{ name: "main", title: "Main", default: true }, { name: "more", title: "More details" }],
  fields: [
    defineField({ name: "title", title: "Event name", type: "string", group: "main", validation: (r) => r.required() }),
    defineField({ name: "tagline", title: "Short tagline", type: "string", group: "main" }),
    defineField({ name: "startDate", title: "Starts", type: "datetime", group: "main", validation: (r) => r.required() }),
    defineField({ name: "endDate", title: "Ends", type: "datetime", group: "main" }),
    pic("poster", "Poster", "Upload your own poster to replace the Fienta image. Any shape works (wide or tall), it is shown in full. Use the same event name and date as in Fienta, or paste the Fienta ticket link below, so the site matches them."),
    defineField({ name: "ticketUrl", title: "Ticket link (Fienta)", type: "url", group: "main" }),
    defineField({ name: "venue", title: "Venue", type: "string", group: "main" }),
    defineField({ name: "address", title: "Address", type: "string", group: "main" }),
    defineField({ name: "city", title: "City", type: "string", initialValue: "Warsaw", group: "main" }),
    defineField({ name: "country", title: "Country", type: "string", initialValue: "Poland", group: "main" }),
    defineField({ name: "status", title: "Status", type: "string", initialValue: "Scheduled", options: { list: ["Scheduled", "Few tickets left", "Sold out", "Postponed", "Cancelled"] }, group: "main" }),
    { ...rich("description", "About the event"), group: "main" },
    defineField({ name: "artists", title: "Line-up", type: "string", group: "more" }),
    defineField({ name: "music", title: "Music", type: "string", group: "more" }),
    defineField({ name: "priceFrom", title: "Tickets from (e.g. 49 zł)", type: "string", group: "more" }),
    defineField({ name: "doorsOpen", title: "Doors open", type: "string", group: "more" }),
    defineField({ name: "dressCode", title: "Dress code", type: "string", group: "more" }),
    defineField({ name: "ageLimit", title: "Age limit", type: "string", group: "more" }),
    defineField({ name: "highlights", title: "Highlights (one per line)", type: "text", rows: 4, group: "more" }),
    defineField({ name: "goodToKnow", title: "Good to know (one per line)", type: "text", rows: 4, group: "more" }),
    defineField({ name: "tableBooking", title: "Table booking info", type: "text", rows: 3, group: "more" }),
    defineField({ name: "eventFaq", title: "FAQ (Question? Answer, one per line)", type: "text", rows: 4, group: "more" }),
    defineField({ name: "instagramUrl", title: "Instagram post", type: "url", group: "more" }),
    defineField({ name: "facebookUrl", title: "Facebook event", type: "url", group: "more" }),
    { ...featured, group: "more" }, { ...hidden, group: "more" }
  ],
  orderings: [{ title: "Date", name: "date", by: [{ field: "startDate", direction: "asc" }] }],
  preview: { select: { title: "title", date: "startDate", media: "poster" }, prepare: ({ title, date, media }) => ({ title, subtitle: date ? new Date(date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Warsaw" }) : "No date", media }) }
});

export const pastEvent = defineType({
  name: "pastEvent", title: "Past events", type: "document",
  fields: [
    defineField({ name: "title", title: "Event name", type: "string", validation: (r) => r.required() }),
    slug(),
    defineField({ name: "eventDate", title: "Date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "venue", title: "Venue", type: "string" }),
    defineField({ name: "city", title: "City", type: "string", initialValue: "Warsaw" }),
    pic("coverImage", "Poster / cover photo"),
    rich("description", "About the event"),
    photos("photos", "Event photos"),
    defineField({ name: "videoUrl", title: "Aftermovie link (YouTube, Instagram or Facebook)", type: "url" }),
    defineField({ name: "instagramUrl", title: "Instagram post", type: "url" }),
    hidden
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "eventDate", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "eventDate", media: "coverImage" } }
});

export const galleryPhoto = defineType({
  name: "galleryPhoto", title: "Gallery", type: "document",
  fields: [
    pic("image", "Photo"),
    defineField({ name: "videoUrl", title: "…or a video link (YouTube, Instagram, Facebook)", type: "url" }),
    defineField({ name: "videoFile", title: "…or upload a short video (MP4, under 50 MB)", type: "file", options: { accept: "video/mp4,video/webm" } }),
    defineField({ name: "title", title: "Title", type: "string" }),
    defineField({ name: "altText", title: "Short description (for Google)", type: "string" }),
    defineField({ name: "pastEvent", title: "Event album", type: "reference", to: [{ type: "pastEvent" }] }),
    position, hidden
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "pastEvent.title", media: "image" } }
});

export const artist = defineType({
  name: "artist", title: "Artists & DJs", type: "document",
  fields: [
    defineField({ name: "title", title: "Name", type: "string", validation: (r) => r.required() }),
    slug(),
    defineField({ name: "category", title: "Type", type: "string", options: { list: ["DJ", "Singer", "Sufi & Qawwali", "Musician", "Band", "Dancer", "MC & Host", "Comedian"] } }),
    pic("profileImage", "Profile photo"), pic("heroImage", "Big banner photo"),
    rich("bio", "Introduction"),
    photos(), videos,
    tags("genres", "Music styles"), tags("languages", "Languages"), tags("eventTypes", "Event types"),
    defineField({ name: "city", title: "City", type: "string", initialValue: "Warsaw" }),
    defineField({ name: "country", title: "Country", type: "string", initialValue: "Poland" }),
    defineField({ name: "travelRegion", title: "Travels to", type: "string" }),
    defineField({ name: "instagramUrl", title: "Instagram", type: "url" }),
    defineField({ name: "seoDescription", title: "Google description", type: "text", rows: 2 }),
    featured, hidden, ...staging
  ],
  preview: { select: { title: "title", subtitle: "category", media: "profileImage" } }
});

export const serviceCategory = defineType({
  name: "serviceCategory", title: "Service types", type: "document",
  fields: [
    defineField({ name: "title", title: "Name", type: "string", validation: (r) => r.required() }),
    slug(),
    defineField({ name: "description", title: "Short description", type: "text", rows: 2 }),
    pic("image", "Photo"),
    rich("body", "More about this service", "Shown on the service's own page. Use bullets for what is included."),
    defineField({ name: "price", title: "Price line (optional)", type: "string", description: "For example: Wedding packages from 16,500 PLN. Leave empty to show no price." }),
    defineField({ name: "artists", title: "Artists to show on this page", type: "array", of: [{ type: "reference", to: [{ type: "artist" }] }] }),
    position, hidden, ...staging
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "description", media: "image" } }
});

export const supplier = defineType({
  name: "supplier", title: "Service providers", type: "document",
  description: "Sound & lighting, photographers, catering, bars and other partners.",
  fields: [
    defineField({ name: "title", title: "Company / name", type: "string", validation: (r) => r.required() }),
    slug(),
    defineField({ name: "categories", title: "Service types", type: "array", of: [{ type: "reference", to: [{ type: "serviceCategory" }] }] }),
    pic("logo", "Logo"), pic("heroImage", "Main photo"),
    rich("bio", "Introduction and packages"),
    photos(), videos,
    defineField({ name: "city", title: "City", type: "string", initialValue: "Warsaw" }),
    defineField({ name: "country", title: "Country", type: "string", initialValue: "Poland" }),
    tags("serviceRegions", "Works in"),
    defineField({ name: "website", title: "Website", type: "url" }),
    defineField({ name: "instagramUrl", title: "Instagram", type: "url" }),
    featured, hidden
  ],
  preview: { select: { title: "title", subtitle: "city", media: "logo" } }
});

export const eventPackage = defineType({
  name: "eventPackage", title: "Event planning packages", type: "document",
  fields: [
    defineField({ name: "title", title: "Name", type: "string", validation: (r) => r.required() }),
    slug(),
    defineField({ name: "eventType", title: "For which event", type: "string" }),
    defineField({ name: "summary", title: "Short summary", type: "text", rows: 2 }),
    rich("inclusions", "What's included"), rich("addOns", "Extras"),
    defineField({ name: "price", title: "Price", type: "string", description: "For example: 18,000 PLN. Leave empty to show no price." }),
    defineField({ name: "showFrom", title: "Show \"from\" before the price", type: "boolean", initialValue: true }),
    defineField({ name: "priceNote", title: "Small note under the price", type: "string", description: "For example: Guide price for about 100 guests." }),
    pic("heroImage", "Photo"), position, hidden, ...staging
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "eventType", media: "heroImage" } }
});

export const socialLink = defineType({
  name: "socialLink", title: "Social links", type: "document",
  fields: [
    defineField({ name: "title", title: "Name (Instagram, Facebook…)", type: "string" }),
    defineField({ name: "url", title: "Link", type: "url" }),
    position,
    defineField({ name: "active", title: "Show on website", type: "boolean", initialValue: true })
  ],
  preview: { select: { title: "title", subtitle: "url" } }
});

export const bookingEnquiry = defineType({
  name: "bookingEnquiry", title: "Booking enquiries", type: "document",
  readOnly: false,
  fields: [
    defineField({ name: "status", title: "Status", type: "string", initialValue: "New", options: { list: ["New", "Contacted", "Quoted", "Booked", "Closed"], layout: "radio", direction: "horizontal" } }),
    ...["title|Name", "email|Email", "phone|Phone", "eventType|Event type", "selectedItem|Interested in", "city|City", "country|Country", "budget|Budget", "currency|Currency", "source|Form"].map((s) => { const [name, title] = s.split("|"); return defineField({ name, title, type: "string" }); }),
    defineField({ name: "eventDate", title: "Event date", type: "date" }),
    defineField({ name: "guests", title: "Guests", type: "number" }),
    defineField({ name: "message", title: "Message", type: "text", rows: 6 }),
    defineField({ name: "consent", title: "Agreed to be contacted", type: "boolean" })
  ],
  orderings: [{ title: "Newest", name: "new", by: [{ field: "_createdAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "eventType", status: "status" }, prepare: ({ title, subtitle, status }) => ({ title: (status === "New" ? "🟡 " : "") + (title || "Enquiry"), subtitle }) }
});

export const instagramPost = defineType({
  name: "instagramPost", title: "Instagram on homepage", type: "document",
  description: "Paste links to your best Instagram reels or posts. They play on the homepage, newest order number first.",
  fields: [
    defineField({ name: "url", title: "Instagram reel or post link", type: "url", description: "Open the reel on Instagram, tap Share > Copy link, paste here.", validation: (r) => r.required().uri({ scheme: ["https"] }).custom((v) => !v || /instagram\.com\/(p|reel|reels|tv)\//.test(v) || "Use a link to one post or reel, like https://www.instagram.com/reel/ABC123/") }),
    defineField({ name: "title", title: "Note (only for you)", type: "string" }),
    position, hidden
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "url" }, prepare: ({ title, subtitle }) => ({ title: title || "Instagram post", subtitle }) }
});

export const sponsor = defineType({
  name: "sponsor", title: "Sponsors & partners", type: "document",
  description: "Logos scroll across the homepage and About page.",
  fields: [
    defineField({ name: "title", title: "Sponsor name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "logo", title: "Logo (PNG with transparent background is best)", type: "image", validation: (r) => r.required() }),
    defineField({ name: "url", title: "Website or Instagram (optional)", type: "url" }),
    position, hidden
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "url", media: "logo" } }
});

export const testimonial = defineType({
  name: "testimonial", title: "Guest reviews", type: "document",
  description: "Real words from guests (from Instagram comments, Google or Facebook reviews). Shown on the About page.",
  fields: [
    defineField({ name: "quote", title: "What they said", type: "text", rows: 3, validation: (r) => r.required().max(320) }),
    defineField({ name: "title", title: "Name (e.g. Priya S.)", type: "string", validation: (r) => r.required() }),
    defineField({ name: "event", title: "Event (optional)", type: "string" }),
    defineField({ name: "photo", title: "Photo (optional)", type: "image", options: { hotspot: true } }),
    position, hidden
  ],
  orderings: [{ title: "Order", name: "pos", by: [{ field: "position", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "quote", media: "photo" } }
});

export const schemaTypes = [upcomingEvent, pastEvent, galleryPhoto, artist, supplier, serviceCategory, eventPackage, sponsor, testimonial, instagramPost, socialLink, bookingEnquiry];
