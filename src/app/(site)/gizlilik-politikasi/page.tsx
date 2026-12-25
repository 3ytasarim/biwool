import { LegalPage, legalMetadata } from "@/components/site/LegalPage";
import { routes } from "@/lib/routes";

const TITLE = "Gizlilik Politikası";
export const revalidate = 300;
export const generateMetadata = () => legalMetadata("privacyText", TITLE, routes.privacy);

export default function Page() {
  return <LegalPage field="privacyText" title={TITLE} />;
}
