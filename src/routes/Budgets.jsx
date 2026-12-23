import { useState } from "react";
import { useBudgets } from "../hooks/useBudgets";
import { useApi } from "../hooks/useApi";
import BudgetList from "../components/budget/BudgetList";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import FormDialog from "../components/ui/FormDialog";
import { getApiErrorMessage } from "../utils/api";

export default function BudgetsPage() {
  const request = useApi();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const currentDate = new Date();

  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const { budgets, loading, error, refetch } = useBudgets(
    selectedMonth,
    selectedYear,
    searchQuery,
  );

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i, 1).toLocaleString("default", { month: "long" }),
  }));

  const yearOptions = Array.from({ length: 5 }, (_, i) => ({
    value: currentDate.getFullYear() - 2 + i,
    label: String(currentDate.getFullYear() - 2 + i),
  }));

  const [data, setData] = useState({
    icon: "😊",
    name: "",
    amount: "",
    month: selectedMonth,
    year: selectedYear,
  });

  const resetData = () => {
    setData({
      icon: "😊",
      name: "",
      amount: "",
      month: selectedMonth,
      year: selectedYear,
    });
  };

  const handleCreateBudget = async () => {
    if (isSubmitting) return;

    const name = data.name.trim();
    const amount = Number(data.amount);

    if (!name) {
      toast.info("Please enter a budget name");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.info("Please enter a valid budget amount");
      return;
    }

    setIsSubmitting(true);

    try {
      await request("/api/v1/budgets", {
        method: "POST",
        body: {
          name,
          amount,
          icon: data.icon,
          month: data.month,
          year: data.year,
        },
      });

      setIsOpen(false);
      resetData();
      toast.success("Budget Created Successfully");
      await refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(Number(e.target.value));
  };

  const handleYearChange = (e) => {
    setSelectedYear(Number(e.target.value));
  };

  const fields = [
    {
      id: "icon",
      label: "Emoji Icon",
      type: "emoji-picker",
      value: data.icon,
      onChange: (value) => setData((prev) => ({ ...prev, icon: value })),
    },
    {
      id: "name",
      label: "Budget Name",
      type: "text",
      placeholder: "Eg. Grocery",
      value: data.name,
      onChange: (value) => setData((prev) => ({ ...prev, name: value })),
      colSpan: "half",
    },
    {
      id: "amount",
      label: "Budget Amount",
      type: "number",
      placeholder: "Eg. 4000",
      value: data.amount,
      onChange: (value) => setData((prev) => ({ ...prev, amount: value })),
      colSpan: "half",
    },
    {
      id: "month",
      label: "Month",
      type: "select",
      value: data.month,
      options: monthOptions,
      onChange: (value) =>
        setData((prev) => ({ ...prev, month: Number(value) })),
      colSpan: "half",
    },
    {
      id: "year",
      label: "Year",
      type: "select",
      value: data.year,
      options: yearOptions,
      onChange: (value) =>
        setData((prev) => ({ ...prev, year: Number(value) })),
      colSpan: "half",
    },
  ];

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="font-bold text-3xl">Budget List</h2>
          <p className="text-content-muted">
            Showing budgets for{" "}
            {monthOptions.find((m) => m.value === selectedMonth)?.label}{" "}
            {selectedYear}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <button
            onClick={() => {
              resetData();
              setIsOpen(true);
            }}
            className="flex gap-2 justify-center items-center bg-button-default hover:bg-button-default-hover px-4 py-2 rounded-md text-button-default-text"
          >
            <PlusIcon className="size-4" /> Create Budget
          </button>
        </div>
      </div>

      {/* Search Field */}
      <div className="flex flex-wrap gap-2 sm:gap-3 mt-4 mb-6 items-center w-full">
        <div className="relative flex-1 basis-full sm:basis-auto min-w-0 sm:min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted size-5" />
          <input
            type="text"
            placeholder="Search by budget name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-line-input rounded-lg focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent text-sm bg-surface-input text-content-primary placeholder:text-content-placeholder"
          />
        </div>
        <select
          value={selectedMonth}
          onChange={handleMonthChange}
          aria-label="Select month"
          className="flex-1 sm:flex-none sm:w-36 md:w-40 p-2 px-3 border border-line-input rounded-lg text-sm bg-surface-input text-content-primary focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent"
        >
          {monthOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={selectedYear}
          onChange={handleYearChange}
          aria-label="Select year"
          className="flex-1 sm:flex-none sm:w-28 md:w-32 p-2 px-3 border border-line-input rounded-lg text-sm bg-surface-input text-content-primary focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent"
        >
          {yearOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-alert-danger-bg border border-alert-danger-border text-alert-danger-text px-4 py-3 rounded mb-4">
          Error loading budgets: {error.message}
        </div>
      )}

      {loading ? (
        <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4].map((item, index) => (
            <div
              key={index}
              className="w-full bg-surface-skeleton rounded-lg h-[145px] animate-pulse"
            ></div>
          ))}
        </div>
      ) : (
        <BudgetList
          budgets={budgets}
          onRefresh={refetch}
          emptyMessage={
            searchQuery.trim()
              ? `No budgets found matching "${searchQuery.trim()}"`
              : `No budget for ${
                  monthOptions.find((m) => m.value === selectedMonth)?.label
                } ${selectedYear}, start by creating one`
          }
        />
      )}

      <FormDialog
        isOpen={isOpen}
        onClose={() => {
          resetData();
          setIsOpen(false);
        }}
        title="Create New Budget"
        fields={fields}
        submitText={isSubmitting ? "Creating..." : "Create Budget"}
        onSubmit={handleCreateBudget}
        submitDisabled={!data.name.trim() || !data.amount || isSubmitting}
      />
    </div>
  );
}
