//React Import
import { useState } from "react";

//Headless UI Import i.e. Framework
import { Input } from "@headlessui/react";
import { db } from "../utils/dbConfig";
import { Budgets, Expenses } from "../utils/schema";

//Pop-Up Import
import { toast } from "react-toastify";

//Improt for Time Format in Table
import moment from "moment";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

function AddExpense({ budgetId, user, refreshData }) {
  const getToday = () => moment().format("YYYY-MM-DD");

  //For Storing the Value on Budget Name, Budget Amount and Expense Date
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
    setLoading(true);
    const amount = Number(data.amount);
    if (!amount || isNaN(amount) || amount < 0) {
      toast.info("Please enter valid valid for Amount");
      setLoading(false);
      return;
    }
    if (!data.date) {
      toast.info("Please select a valid Expense Date");
      setLoading(false);
      return;
    }
    const result = await db
      .insert(Expenses)
      .values({
        name: data.name,
        amount: amount,
        budgetId: budgetId,
        createdAt: moment(data.date, "YYYY-MM-DD").format("DD/MM/YYYY"),
      })
      .returning({ insertedId: Budgets.id });

    resetData();
    if (result) {
      toast.success("New Expense Created !!");
      refreshData();
    }
    setLoading(false);
  };
  return (
    <div className="border p-5 rounded-lg bg-white dark:bg-slate-800 dark:border-slate-700">
      <h2 className="font-bold text-lg">Add Expense</h2>
      <div className="mt-2 text-left grid grid-cols-2 gap-3">
        <div>
          <h2 className="text-sm font-medium my-1">Expense Name</h2>
          <Input
            name="full_name"
            value={data.name}
            type="text"
            placeholder="E.g. Grocery"
            className="border-2 w-full p-2 text-sm rounded-lg px-4 bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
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
            className="border-2 w-full p-2 text-sm rounded-lg px-4 bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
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
          className="border-2 w-full p-2 text-sm rounded-lg px-4 bg-white text-gray-900 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
          onChange={(e) => setData({ ...data, date: e.target.value })}
        />
      </div>
      <button
        disabled={!(data.name && data.amount && data.date) || loading}
        className="mt-3 inline-block rounded border border-indigo-600 bg-indigo-600 px-8 py-3 text-sm font-medium text-white focus:outline-none focus:ring active:text-indigo-500 w-full cursor-pointer"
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
