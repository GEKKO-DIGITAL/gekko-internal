import { EmployeeProfileView } from "@/features/employees/components/EmployeeProfileView";

export default async function EmployeeDetailPage({ params }) {
  const { uid } = await params;
  return <EmployeeProfileView uid={uid} />;
}
