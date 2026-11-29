import { ProjectDetailView } from "@/features/projects/components/ProjectDetailView";

export default async function ProjectDetailPage({ params }) {
  const { id } = await params;
  return <ProjectDetailView projectId={id} />;
}
