//React Import
import { useState } from "react";

//Headless UI Import i.e. Framework
import { Input } from "@headlessui/react";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";
import { notifyNotificationsUpdated } from "../utils/notifications";

//Pop-Up Import
import { toast } from "react-toastify";

//Improt for Time Format in Table
import moment from "moment";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

function AddExpense({ budgetId, refreshData }) {
  const request = useApi();
  const getToday = () => moment().format("YYYY-MM-DD");

  //For Storing the Value on Expense Name, Amount and Expense Date
  const [data, setData] = useState({
    name: "",
    amount: "",
    date: getToday(),
  });
  const [loading, setLoading] = useState(false);

  const resetData = () => {
    setData({
      name: "",
      amount: "",
      date: getToday(),
    });
  };

  //Function to Add New Expenses
  const addNewExpense = async () => {
    const amount = Number(data.amount);
    const name = data.name.trim();

    if (!name) {
      toast.info("Please enter an expense name");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.info("Please enter a valid amount greater than zero");
      return;
    }
    if (!data.date) {
      toast.info("Please select a valid Expense Date");
      return;
    }

    setLoading(true);

    try {
      await request("/api/v1/expenses", {
        method: "POST",
        body: {
          name,
          amount,
          date: data.date,
          budgetId: Number(budgetId),
        },
      });

      resetData();
      notifyNotificationsUpdated();
      toast.success("New Expense Created !!");
      await refreshData?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-line-primary p-5 rounded-lg bg-surface-card">
      <h2 className="font-bold text-lg">Add Expense</h2>
      <div className="mt-2 text-left grid grid-cols-2 gap-3">
        <div>
          <h2 className="text-sm font-medium my-1">Expense Name</h2>
          <Input
            name="full_name"
            value={data.name}
            type="text"
            placeholder="E.g. Grocery"
            className="border-2 border-line-input w-full p-2 text-sm rounded-lg px-4 bg-surface-input text-content-primary placeholder:text-content-placeholder"
            onChange={(e) => setData({ ...data, name: e.target.value })}
          />
        </div>
        <div>
          <h2 className="text-sm font-medium my-1">Expense Amount</h2>
          <Input
            name="amount"
            value={data.amount}
            type="number"
            placeholder="E.g. ₹5000"
            className="border-2 border-line-input w-full p-2 text-sm rounded-lg px-4 bg-surface-input text-content-primary placeholder:text-content-placeholder"
            onChange={(e) => setData({ ...data, amount: e.target.value })}
          />
        </div>
      </div>
      <div className="mt-2 text-left">
        <h2 className="text-sm font-medium my-1">Expense Date</h2>
        <Input
          name="date"
          value={data.date}
          type="date"
          className="border-2 border-line-input w-full p-2 text-sm rounded-lg px-4 bg-surface-input text-content-primary placeholder:text-content-placeholder"
          onChange={(e) => setData({ ...data, date: e.target.value })}
        />
      </div>
      <button
        disabled={!(data.name && data.amount && data.date) || loading}
        className="mt-3 inline-block rounded border border-button-default-border bg-button-default px-8 py-3 text-sm font-medium text-button-default-text hover:bg-button-default-hover focus:outline-none focus:ring-2 focus:ring-focus active:bg-button-default-hover w-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={addNewExpense}
      >
        {loading ? (
          <ArrowPathIcon className="animate-spin size-5 text-center" />
        ) : (
          "Add New Expense"
        )}
      </button>
    </div>
  );
}

export default AddExpense;
