import PageShell from "@/components/PageShell";
import Work from "@/components/Work";
import Cta from "@/components/Cta";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("work");

export default function WorkPage() {
  return (
    <PageShell page="work">
      <Work showHeader={false} />
      <Cta />
    </PageShell>
  );
}
