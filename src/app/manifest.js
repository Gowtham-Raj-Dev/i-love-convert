import { SITE } from "../lib/site";

export const dynamic = "force-static";

export default function manifest() {
  return {
    name: `${SITE.name} — Browser Utility Studio`,
    short_name: SITE.shortName,
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#F8F8F6",
    theme_color: "#5B4EE8",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
