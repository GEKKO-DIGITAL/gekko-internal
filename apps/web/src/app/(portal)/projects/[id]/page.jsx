export default function ProjectDetailPage({ params }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Project: {params.id}</h1>
    </div>
  )
}
