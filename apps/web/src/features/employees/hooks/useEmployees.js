import { useQuery } from "@tanstack/react-query";
import { listEmployees } from "../api/employees.api";

/**
 * Fetch employees filtered by status (default 'all' so directory counts are accurate).
 * @param {{ status?: string, department?: string }} [params]
 */
export function useEmployees(params = { status: "all" }) {
  return useQuery({
    queryKey: ["employees", params],
    queryFn: () => listEmployees(params),
  });
}
