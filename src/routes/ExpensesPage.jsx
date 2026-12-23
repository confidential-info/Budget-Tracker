//React Import
import { useCallback, useEffect, useMemo, useState } from "react";

//Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";
import { toast } from "react-toastify";
import DataTable from "../components/ui/DataTable";
import FormDialog from "../components/ui/FormDialog";
import EditExpenses from "../components/EditExpenses";
import { FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";

const EMPTY_FILTERS = {
  budgetId: "",
  from: "",
  to: "",
};

const EMPTY_PAGINATION = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const SORT_OPTIONS = [
  { value: "id:desc", label: "Newest first" },
  { value: "id:asc", label: "Oldest first" },
  { value: "date:desc", label: "Date (newest)" },
  { value: "date:asc", label: "Date (oldest)" },
  { value: "amount:desc", label: "Amount (high to low)" },
  { value: "amount:asc", label: "Amount (low to high)" },
  { value: "name:asc", label: "Name (A to Z)" },
  { value: "name:desc", label: "Name (Z to A)" },
];

function ExpensesPage() {
  const request = useApi();
  const { user } = useUser();
  const userId = user?.id;

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterValues, setFilterValues] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState("id:desc");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [budgetList, setBudgetList] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce search input before calling the API.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Budgets are needed for the filter dropdown and budget-name column.
  useEffect(() => {
    if (!userId) return;

    let ignore = false;

    const loadBudgets = async () => {
      try {
        const data = await request("/api/v1/budgets");
        if (!ignore) setBudgetList(data ?? []);
      } catch (err) {
        if (!ignore) console.error("Failed to load budgets:", err);
      }
    };

    loadBudgets();

    return () => {
      ignore = true;
    };
  }, [request, userId]);

  const budgetNameById = useMemo(
    () => new Map(budgetList.map((budget) => [budget.id, budget.name])),
    [budgetList],
  );

  // Load expenses from the paginated/filterable API.
  useEffect(() => {
    if (!userId) return;

    let ignore = false;

    const loadExpenses = async () => {
      setLoading(true);
      setError(null);

      try {
        const [sortBy, sortOrder] = sort.split(":");
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
          sortBy,
          sortOrder,
        });

        if (debouncedSearch) params.set("search", debouncedSearch);
        if (appliedFilters.budgetId) {
          params.set("budgetId", appliedFilters.budgetId);
        }
        if (appliedFilters.from) params.set("startDate", appliedFilters.from);
        if (appliedFilters.to) params.set("endDate", appliedFilters.to);

        const data = await request(`/api/v1/expenses?${params.toString()}`);

        if (ignore) return;

        setExpenses(data?.items ?? []);
        setPagination(data?.pagination ?? EMPTY_PAGINATION);
      } catch (err) {
        if (!ignore) setError(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadExpenses();

    return () => {
      ignore = true;
    };
  }, [
    request,
    userId,
    page,
    debouncedSearch,
    appliedFilters,
    sort,
    reloadKey,
  ]);

  const refreshExpenses = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
    setPage(1);
  };

  const handleSortChange = (event) => {
    setSort(event.target.value);
    setPage(1);
  };

  const handleApplyFilters = () => {
    if (filterValues.from && filterValues.to && filterValues.from > filterValues.to) {
      toast.info("From date cannot be after To date");
      return;
    }
    setAppliedFilters({ ...filterValues });
    setPage(1);
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setFilterValues({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setPage(1);
    setIsFilterOpen(false);
  };

  const handleDeleteExpense = async (expense) => {
    try {
      await request(`/api/v1/expenses/${expense.id}`, { method: "DELETE" });
      toast.success("Expense Deleted !!");

      // Avoid landing on an empty page after deleting its last row.
      if (expenses.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        refreshExpenses();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const expenseColumns = [
    { key: "name", label: "Name" },
    {
      key: "budgetName",
      label: "Budget Name",
      render: (expense) => budgetNameById.get(expense.budgetId) ?? "-",
    },
    { key: "amount", label: "Amount" },
    { key: "createdAt", label: "Date" },
    {
      key: "action",
      label: "Action",
      render: (expense) => (
        <div className="flex gap-4 items-center">
          <EditExpenses
            expenseInfo={expense}
            refreshData={refreshExpenses}
          />
          <TrashIcon
            className="size-6 text-content-danger cursor-pointer"
            onClick={() => handleDeleteExpense(expense)}
          />
        </div>
      ),
    },
  ];

  const filterFields = [
    {
      id: "budgetId",
      label: "Budget Name",
      type: "select",
      value: filterValues.budgetId,
      options: [
        { value: "", label: "All Budgets" },
        ...budgetList.map((budget) => ({
          value: String(budget.id),
          label: budget.name,
        })),
      ],
      onChange: (value) =>
        setFilterValues((prev) => ({ ...prev, budgetId: value })),
    },
    {
      id: "from",
      label: "From Date",
      type: "date",
      colSpan: "half",
      value: filterValues.from,
      onChange: (value) =>
        setFilterValues((prev) => ({ ...prev, from: value })),
    },
    {
      id: "to",
      label: "To Date",
      type: "date",
      colSpan: "half",
      value: filterValues.to,
      onChange: (value) =>
        setFilterValues((prev) => ({ ...prev, to: value })),
    },
  ];

  return (
    <div className="m-8 text-left">
      <h2 className="font-bold text-3xl">My Expenses</h2>
      <div className="flex flex-wrap gap-2 mt-4 items-center">
        {/* Search Input */}
        <div className="relative flex-1 basis-full sm:basis-auto min-w-0 sm:min-w-[220px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted size-5" />
          <input
            type="text"
            placeholder="Search by expense name..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 border border-line-input rounded-lg focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent text-sm bg-surface-input text-content-primary placeholder:text-content-placeholder"
          />
        </div>

        <select
          value={sort}
          onChange={handleSortChange}
          aria-label="Sort expenses"
          className="p-2 px-3 border border-line-input rounded-lg text-sm bg-surface-input text-content-primary focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            setFilterValues({ ...appliedFilters });
            setIsFilterOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 border border-line-input rounded-lg bg-surface-card hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-focus"
        >
          <FunnelIcon className="size-5 text-content-secondary" />
          <span className="text-sm font-medium text-content-secondary">Filter</span>
        </button>
      </div>

      <FormDialog
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        title="Filter Expenses"
        fields={filterFields}
        submitText="Apply Filter"
        cancelText="Reset Filter"
        onSubmit={handleApplyFilters}
        onCancel={handleResetFilters}
      />

      {error && (
        <div className="bg-alert-danger-bg border border-alert-danger-border text-alert-danger-text px-4 py-3 rounded mt-4">
          Error loading expenses: {getApiErrorMessage(error)}
        </div>
      )}

      {loading ? (
        <div className="mt-4 bg-surface-skeleton rounded-lg w-full h-[120px] animate-pulse"></div>
      ) : (
        <>
          <DataTable
            columns={expenseColumns}
            data={expenses}
            rowKey="id"
            emptyMessage="No expenses found."
          />

          {pagination.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-sm text-content-secondary">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
                {pagination.total === 1 ? "expense" : "expenses"})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="px-3 py-1.5 border border-line-input rounded-lg bg-surface-card hover:bg-surface-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="px-3 py-1.5 border border-line-input rounded-lg bg-surface-card hover:bg-surface-hover disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ExpensesPage;
