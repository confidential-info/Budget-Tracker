//React Import
import { useEffect, useState } from "react";

//Database Import i.e. PostgreSQL
import { db } from "../utils/dbConfig";
import { Budgets, Expenses } from "../utils/schema";
import { and, desc, eq, getTableColumns, like, or, sql } from "drizzle-orm";

//Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";
import { toast } from "react-toastify";
import DataTable from "../components/ui/DataTable";
import FormDialog from "../components/ui/FormDialog";
import EditExpenses from "../components/EditExpenses";
import { FunnelIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { TrashIcon } from "@heroicons/react/24/outline";

const EMPTY_FILTERS = {
  budgetId: "",
  from: "",
  to: "",
};

function ExpensesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterValues, setFilterValues] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);

  //To get user details from Clerk User
  const { user } = useUser();

  //Stattes to update data collected from database
  const [budgetList, setBudgetList] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    user && getBudgetInfo(searchQuery, appliedFilters);
  }, [user, searchQuery, appliedFilters]);

  //Fetchign all data from database
  const getBudgetInfo = async (query, filters = appliedFilters) => {
    const result = await db
      .select({
        ...getTableColumns(Budgets),
        totalSpent: sql`sum(${Expenses.amount})`.mapWith(Number),
        totalItem: sql`count(${Expenses.id})`.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, user?.primaryEmailAddress?.emailAddress))
      .groupBy(Budgets.id)
      .orderBy(desc(Budgets.id));
    setBudgetList(result);
    getAllExpenses(query, filters);
  };

  //Fetching data for Particular User
  const getAllExpenses = async (query, filters = appliedFilters) => {
    const conditions = [
      eq(Budgets.createdBy, user.primaryEmailAddress.emailAddress),
    ];

    if (query && query.trim()) {
      conditions.push(
        or(
          like(Expenses.name, `%${query.trim()}%`),
          like(sql`${Expenses.amount}::text`, `%${query.trim()}%`),
        ),
      );
    }

    if (filters.budgetId) {
      conditions.push(eq(Expenses.budgetId, Number(filters.budgetId)));
    }

    if (filters.from) {
      conditions.push(
        sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY') >= CAST(${filters.from} AS DATE)`,
      );
    }

    if (filters.to) {
      conditions.push(
        sql`to_date(${Expenses.createdAt}, 'DD/MM/YYYY') <= CAST(${filters.to} AS DATE)`,
      );
    }

    const result = await db
      .select({
        id: Expenses.id,
        name: Expenses.name,
        budgetName: Budgets.name,
        amount: Expenses.amount,
        createdAt: Expenses.createdAt,
      })
      .from(Budgets)
      .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(and(...conditions))
      .orderBy(desc(Expenses.id));

    setExpenses(result);
  };

  const handleApplyFilters = () => {
    if (filterValues.from && filterValues.to && filterValues.from > filterValues.to) {
      toast.info("From date cannot be after To date");
      return;
    }
    setAppliedFilters({ ...filterValues });
    setIsFilterOpen(false);
  };

  const handleResetFilters = () => {
    setFilterValues({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setIsFilterOpen(false);
  };

  const handleDeleteExpense = async (expense) => {
    const result = await db
      .delete(Expenses)
      .where(eq(Expenses.id, expense.id))
      .returning();

    if (result) {
      toast.success("Expense Deleted !!");
      getBudgetInfo(searchQuery, appliedFilters);
    }
  };

  const expenseColumns = [
    { key: "name", label: "Name" },
    { key: "budgetName", label: "Budget Name" },
    { key: "amount", label: "Amount" },
    { key: "createdAt", label: "Date" },
    {
      key: "action",
      label: "Action",
      render: (expense) => (
        <div className="flex gap-4 items-center">
          <EditExpenses
            expenseInfo={expense}
            refreshData={() => getBudgetInfo(searchQuery, appliedFilters)}
          />
          <TrashIcon
            className="size-6 text-red-600 dark:text-red-400 cursor-pointer"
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
      <div className="flex gap-2 mt-4">
        {/* Search Input - 3/4 width */}
        <div className="relative w-3/4">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-400 size-5" />
          <input
            type="text"
            placeholder="Search by expense name or amount..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm bg-white text-gray-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-400"
          />
        </div>
        <div className="w-1/4">
          <button
            onClick={() => {
              setFilterValues({ ...appliedFilters });
              setIsFilterOpen(true);
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <FunnelIcon className="size-5 text-gray-600 dark:text-slate-300" />
            <span className="text-sm font-medium text-gray-700 dark:text-slate-200">Filter</span>
          </button>
        </div>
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
      <DataTable
        columns={expenseColumns}
        data={expenses}
        rowKey="id"
        emptyMessage="No expenses found."
      />
    </div>
  );
}

export default ExpensesPage;
