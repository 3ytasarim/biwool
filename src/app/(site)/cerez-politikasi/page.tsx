import { LegalPage, legalMetadata } from "@/components/site/LegalPage";
import { routes } from "@/lib/routes";

const TITLE = "Çerez Politikası";
export const revalidate = 300;
export const generateMetadata = () => legalMetadata("cookiesText", TITLE, routes.cookies);

export default function Page() {
  return <LegalPage field="cookiesText" title={TITLE} />;
}
