import { SITE } from "../../lib/site";

export const metadata = {
  title: `Saved Favorite Tools | ${SITE.name}`,
  description: "Access your locally saved favorite image, PDF, developer, text, and color tools in CodeLove Toolkit.",
  alternates: { canonical: "/favorites/" },
  robots: { index: false, follow: true },
};

export default function FavoritesLayout({ children }) {
  return children;
}
