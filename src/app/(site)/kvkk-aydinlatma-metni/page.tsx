import { LegalPage, legalMetadata } from "@/components/site/LegalPage";
import { routes } from "@/lib/routes";

const TITLE = "KVKK Aydınlatma Metni";
export const revalidate = 300;
export const generateMetadata = () => legalMetadata("kvkkText", TITLE, routes.kvkk);

export default function Page() {
  return <LegalPage field="kvkkText" title={TITLE} />;
}
