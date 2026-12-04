import PageShell from "@/components/PageShell";
import Cta from "@/components/Cta";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("contact");

export default function Page() {
  return (
    <PageShell page="contact">
      <Cta />
    </PageShell>
  );
}
