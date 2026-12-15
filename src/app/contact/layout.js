import { SITE } from "../../lib/site";

export const metadata = {
  title: `Contact ${SITE.name}`,
  description: "Contact CodeLove Toolkit for feedback, format support, or feature requests across 70+ free browser utilities.",
  alternates: { canonical: "/contact/" },
};

export default function ContactLayout({ children }) {
  return children;
}
