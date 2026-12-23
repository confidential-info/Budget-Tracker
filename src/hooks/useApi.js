import { useCallback } from "react";
import { useAuth } from "@clerk/clerk-react";
import { apiRequest } from "../utils/api";

/**
 * Returns a request function that attaches the current Clerk session token.
 * Usage: await request("/api/v1/budgets", { method: "POST", body: {...} })
 */
export function useApi() {
  const { getToken } = useAuth();

  return useCallback(
    async (path, options = {}) => {
      const token = await getToken();
      return apiRequest(path, { ...options, token });
    },
    [getToken],
  );
}
