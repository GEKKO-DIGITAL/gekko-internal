import PageShell from "@/components/PageShell";
import Why from "@/components/Why";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("standards");

export default function Page() {
  return (
    <PageShell page="standards">
      <Why />
    </PageShell>
  );
}
