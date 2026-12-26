import { defineAstroPaperConfig } from "./src/types/config";

// Canonical URLs, RSS and the sitemap use this address. Vercel sets VERCEL in its
// builds; local builds use localhost.
const url = process.env.VERCEL
  ? "https://blog.alterbytelabs.com/"
  : "http://localhost:4321/";

// The one place for the site name and other site-wide settings.
export default defineAstroPaperConfig({
  site: {
    url,
    title: "AlterByte Notes",
    description: "Notes on networking, security and automation.",
    author: "Rama",
    lang: "en",
    timezone: "UTC",
    dir: "ltr",
  },
  posts: {
    perPage: 20,
    perIndex: 20,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: false,
    showBackButton: false,
    editPost: { enabled: false },
    search: "pagefind",
    toc: false,
  },
  socials: [],
  shareLinks: [
    {
      name: "linkedin",
      url: "https://www.linkedin.com/sharing/share-offsite/?url=",
    },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
