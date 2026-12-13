import { SITE } from "../../lib/site";

export const metadata = {
  title: `Recently Used Tools | ${SITE.name}`,
  description: "Resume your recently opened browser utilities in CodeLove Toolkit.",
  alternates: { canonical: "/recently-used/" },
  robots: { index: false, follow: true },
};

export default function RecentlyUsedLayout({ children }) {
  return children;
}
