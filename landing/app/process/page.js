import PageShell from "@/components/PageShell";
import Process from "@/components/Process";
import { pageMetadata } from "@/content/seo";

export const metadata = pageMetadata("process");

export default function Page() {
  return (
    <PageShell page="process">
      <Process />
    </PageShell>
  );
}
