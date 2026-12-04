import PageShell from "@/components/PageShell";
import TheShift from "@/components/TheShift";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("about");

export default function Page() {
  return (
    <PageShell page="about">
      <TheShift />
    </PageShell>
  );
}
