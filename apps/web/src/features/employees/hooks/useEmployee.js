import { useQuery } from "@tanstack/react-query";
import { getEmployee } from "../api/employees.api";

/**
 * Fetch a single employee profile with onboarding, projects, Trello, and GitHub stats.
 * @param {string} uid
 */
export function useEmployee(uid) {
  return useQuery({
    queryKey: ["employees", uid],
    queryFn: () => getEmployee(uid),
    enabled: Boolean(uid),
  });
}
