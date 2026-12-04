import PageShell from "@/components/PageShell";
import Services from "@/components/Services";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("services");

export default function Page() {
  return (
    <PageShell page="services">
      <Services />
    </PageShell>
  );
}
