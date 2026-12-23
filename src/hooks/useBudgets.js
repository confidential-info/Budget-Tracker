import { useState, useEffect, useCallback } from "react";
import { useApi } from "./useApi";

export function useBudgets(month, year, searchQuery = "") {
  const request = useApi();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  // Debounce the search text so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchBudgets = useCallback(async () => {
    setError(null);
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (month) params.set("month", month);
      if (year) params.set("year", year);

      const search = debouncedSearch.trim();
      if (search) params.set("search", search);

      const query = params.toString();
      const data = await request(
        `/api/v1/budgets${query ? `?${query}` : ""}`,
      );
      setBudgets(data ?? []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [request, month, year, debouncedSearch]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  return { budgets, loading, error, refetch: fetchBudgets };
}
