export default function EmployeeDetailPage({ params }) {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Employee: {params.uid}</h1>
    </div>
  )
}
