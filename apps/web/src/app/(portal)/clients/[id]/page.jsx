export default function ClientDetailPage({ params }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Client: {params.id}</h1>
    </div>
  )
}
