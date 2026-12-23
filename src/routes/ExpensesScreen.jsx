//React Import
import React, { useCallback, useEffect, useState } from "react";

//React Router DOM Imports
import { useNavigate, useParams } from "react-router-dom";

// Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";

//Component Imports
import BudgetItem from "../components/budget/BudgetItem";
import AddExpense from "../components/AddExpense";
import DataTable from "../components/ui/DataTable";
import EditExpenses from "../components/EditExpenses";
import EditBudget from "../components/EditBudget";

//Trash Icon Import
import { TrashIcon } from "@heroicons/react/24/outline";

//Headless UI Component Import
import {
  Description,
  Dialog,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import { toast } from "react-toastify";

function ExpensesScreen() {
  //State for Delete Budget Dialog
  const [isOpen, setIsOpen] = useState(false);

  // Dynamic Route ID
  const { id } = useParams();
  const route = useNavigate();
  const request = useApi();

  const { user } = useUser();
  const userId = user?.id;

  //State for setting Budget-Info and Display budget list
  const [budgetInfo, setBudgetInfo] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getBudgetInfo = useCallback(async () => {
    if (!userId) return;

    try {
      setError(null);
      const [budget, expenseResult] = await Promise.all([
        request(`/api/v1/budgets/${id}`),
        request(
          `/api/v1/expenses?budgetId=${id}&limit=100&sortBy=id&sortOrder=desc`,
        ),
      ]);

      setBudgetInfo(budget);
      setExpensesList(expenseResult?.items ?? []);
    } catch (err) {
      setError(err);
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [request, id, userId]);

  useEffect(() => {
    getBudgetInfo();
  }, [getBudgetInfo]);

  const deleteBudget = async () => {
    try {
      await request(`/api/v1/budgets/${id}`, { method: "DELETE" });
      setIsOpen(false);
      toast.success("Budget Deleted !!");
      route("/dashboard/budgets", { replace: true });
    } catch (err) {
      setIsOpen(false);
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteExpense = async (expense) => {
    try {
      await request(`/api/v1/expenses/${expense.id}`, { method: "DELETE" });
      toast.success("Expense Deleted !!");
      await getBudgetInfo();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const expenseColumns = [
    { key: "name", label: "Name" },
    { key: "amount", label: "Amount" },
    { key: "createdAt", label: "Date" },
    {
      key: "action",
      label: "Action",
      render: (expense) => (
        <div className="flex gap-4 items-center">
          <EditExpenses
            expenseInfo={expense}
            refreshData={() => getBudgetInfo()}
          />
          <TrashIcon
            className="size-6 text-content-danger cursor-pointer"
            onClick={() => handleDeleteExpense(expense)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold flex justify-between items-center">
        My Expenses
        <div className="flex gap-2 items-center">
          {budgetInfo && (
            <EditBudget
              budgetInfo={budgetInfo}
              refreshData={() => getBudgetInfo()}
            />
          )}
          <button
            onClick={() => setIsOpen(true)}
            disabled={!budgetInfo}
            className="flex gap-2 rounded border border-button-destructive bg-button-destructive px-5 py-2 text-sm font-medium text-button-destructive-text hover:bg-transparent hover:text-content-danger focus:outline-none focus:ring-2 focus:ring-focus active:bg-button-destructive-hover disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TrashIcon className="size-6" /> Delete
          </button>
          <Dialog
            open={isOpen}
            onClose={() => setIsOpen(false)}
            className="relative z-50"
          >
            <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-surface-overlay">
              <DialogPanel className="max-w-lg space-y-4 border border-line-primary bg-surface-card p-7 rounded-lg text-content-primary">
                <DialogTitle className="font-bold">
                  Are you absolutely sure ?
                </DialogTitle>
                <Description className="text-content-muted">
                  This action cannot be undone. This will permanently delete
                  your current budget along with expenses.
                </Description>
                <div className="flex gap-4 justify-end">
                  <button
                    className="inline-block text-sm font-medium border border-button-secondary-border bg-button-secondary text-button-secondary-text px-4 py-2 rounded hover:bg-button-secondary-hover"
                    onClick={() => setIsOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="inline-block text-sm font-medium border border-button-default-border bg-button-default text-button-default-text px-4 py-2 rounded hover:bg-button-default-hover"
                    onClick={() => deleteBudget()}
                  >
                    Continue
                  </button>
                </div>
              </DialogPanel>
            </div>
          </Dialog>
        </div>
      </h2>

      {error && (
        <div className="bg-alert-danger-bg border border-alert-danger-border text-alert-danger-text px-4 py-3 rounded mt-4">
          {getApiErrorMessage(error)}
        </div>
      )}

      <div className="grid grid-col-1 md:grid-cols-2 mt-6 gap-5">
        {budgetInfo ? (
          <BudgetItem budget={budgetInfo} />
        ) : (
          <div className="bg-surface-skeleton rounded-lg w-full h-[170px] animate-pulse"></div>
        )}
        <AddExpense
          budgetId={id}
          refreshData={() => getBudgetInfo()}
        />
      </div>
      <div className="mt-4">
        {loading ? (
          <div className="bg-surface-skeleton rounded-lg w-full h-[120px] animate-pulse"></div>
        ) : (
          <DataTable
            columns={expenseColumns}
            data={expensesList}
            rowKey="id"
            emptyMessage="No expenses found for this budget."
          />
        )}
      </div>
    </div>
  );
}

export default ExpensesScreen;
