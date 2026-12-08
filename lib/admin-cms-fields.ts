/** Form fields and list labels for each CMS type. Shared by the server page and the client form. */
export type FieldDef = { name: string; label: string; kind?: "text" | "textarea" | "number" | "bool" | "datetime" | "url"; required?: boolean };

export const CMS_FIELDS: Record<string, { label: string; labelKey: string; toggleKey?: string; toggleLabel?: string; fields: FieldDef[] }> = {
  faqs: {
    label: "FAQs", labelKey: "question", toggleKey: "isActive", toggleLabel: "Show on site",
    fields: [
      { name: "group", label: "Topic (e.g. Delivery)", required: true },
      { name: "question", label: "Question", required: true },
      { name: "answer", label: "Answer", kind: "textarea", required: true },
      { name: "sortOrder", label: "Order", kind: "number" },
      { name: "isActive", label: "Show on site", kind: "bool" },
    ],
  },
  testimonials: {
    label: "Testimonials", labelKey: "authorName", toggleKey: "isApproved", toggleLabel: "Approved",
    fields: [
      { name: "quote", label: "Quote (real customer words only)", kind: "textarea", required: true },
      { name: "authorName", label: "Author name", required: true },
      { name: "authorPlace", label: "Town / city" },
      { name: "sortOrder", label: "Order", kind: "number" },
      { name: "isApproved", label: "Approved to show", kind: "bool" },
    ],
  },
  banners: {
    label: "Banners", labelKey: "title", toggleKey: "isActive", toggleLabel: "Live",
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "subtitle", label: "Subtitle" },
      { name: "imageUrl", label: "Image URL", kind: "url", required: true },
      { name: "linkUrl", label: "Link URL" },
      { name: "placement", label: "Placement (e.g. home-hero)" },
      { name: "sortOrder", label: "Order", kind: "number" },
      { name: "startsAt", label: "Starts", kind: "datetime" },
      { name: "endsAt", label: "Ends", kind: "datetime" },
      { name: "isActive", label: "Live", kind: "bool" },
    ],
  },
  blog: {
    label: "Blog", labelKey: "title", toggleKey: "isPublished", toggleLabel: "Published",
    fields: [
      { name: "slug", label: "URL slug (lowercase, hyphens)", required: true },
      { name: "title", label: "Title", required: true },
      { name: "excerpt", label: "Excerpt" },
      { name: "body", label: "Body", kind: "textarea", required: true },
      { name: "coverUrl", label: "Cover image URL", kind: "url" },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description" },
      { name: "isPublished", label: "Publish now", kind: "bool" },
    ],
  },
  pages: {
    label: "Pages", labelKey: "title",
    fields: [
      { name: "slug", label: "URL slug (e.g. shipping)", required: true },
      { name: "title", label: "Title", required: true },
      { name: "body", label: "Body", kind: "textarea", required: true },
      { name: "seoTitle", label: "SEO title" },
      { name: "seoDescription", label: "SEO description" },
    ],
  },
};
