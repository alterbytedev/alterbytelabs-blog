import { defineAstroPaperConfig } from "./src/types/config";

// Vercel sets this at build time, so canonical URLs, RSS and the sitemap work
// without any setup. With a custom domain it holds that domain.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// The one place for the site name and other site-wide settings.
export default defineAstroPaperConfig({
  site: {
    url: vercelHost ? `https://${vercelHost}/` : "http://localhost:4321/",
    title: "My Tech Notes",
    description: "Notes on networking, security and automation.",
    author: "Your Name",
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
