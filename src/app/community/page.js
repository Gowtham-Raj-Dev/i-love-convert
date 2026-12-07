import Breadcrumbs from "../../components/Breadcrumbs";
import CommunityBoard from "../../components/CommunityBoard";
import { SITE } from "../../lib/site";

export const metadata = {
  title: `Community Messages — ${SITE.name}`,
  description:
    "Request new file, PDF, image, or developer converters, share feedback, or report format bugs on Toolkit.",
  alternates: { canonical: `${SITE.url}/community/` },
};

export default function CommunityPage() {
  return (
    <div className="ilc-page-shell">
      <div className="ilc-container">
        <Breadcrumbs items={[{ label: "Community" }]} />
        <CommunityBoard
          site="iloveconvert.codelove.in" /* old name kept as the data key so earlier posts stay */
          siteName="Toolkit"
          subtitle="Request new image, PDF, vector, text, or developer utilities, or report a format edge case. Replies from Gowtham appear right here."
          topics={["Image Tools", "PDF & Docs", "Developer Tools", "New Converter Idea", "Bug Report"]}
          placeholder="Which file converter or utility should Toolkit add next?"
          theme="auto"
          accent="#e11d48"
          accentInk="#ffffff"
        />
      </div>
    </div>
  );
}
