import { useQuery } from "@tanstack/react-query";
import { listLeaveRequests } from "../api/employees.api";

/**
 * Fetch permanent leave request history for an employee.
 * @param {string} uid
 */
export function useEmployeeLeaves(uid) {
  return useQuery({
    queryKey: ["employees", uid, "leaves"],
    queryFn: () => listLeaveRequests(uid),
    enabled: Boolean(uid),
  });
}
