import React from "react";
import { Link } from "react-router-dom";

function BudgetItem({ budget }) {
  const calculateProgress = () => {
    const percentage = (budget.totalSpent / budget.amount) * 100;
    return Math.min(percentage.toFixed(2), 100);
  };
  const isExceeded = budget.totalSpent > budget.amount;
  return (
    <Link to={"/dashboard/expenses/" + budget.id}>
      <div className="p-5 rounded-lg border cursor-pointer hover:shadow-md h-[170px] bg-white dark:bg-slate-800 dark:border-slate-700">
        {isExceeded ? (
          <h2 className="text-red-500 dark:text-red-400">
            *You are over limit. Please maintain them
          </h2>
        ) : null}
        <div className="flex gap-2 items-center justify-between">
          <div className="flex gap-2 items-center">
            <h2 className="text-2xl p-3 px-4 bg-slate-200 dark:bg-slate-700 rounded-full">
              {budget.icon}
            </h2>
            <div className="text-left">
              <h2 className="font-bold">{budget.name}</h2>
              <h2 className="text-sm text-gray-500 dark:text-slate-400">{budget.totalItem} Item</h2>
            </div>
          </div>
          <h2 className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">
            ₹{budget.amount}
          </h2>
        </div>
        <div className="mt-5">
          <div className="flex justify-between item-center mb-3">
            <h2
              className={`text-xs ${isExceeded ? "text-red-500 dark:text-red-400" : "text-slate-400"}`}
            >
              ₹{budget.totalSpent ? budget.totalSpent : 0} Spent
            </h2>
            <h2
              className={`text-xs ${isExceeded ? "text-red-500 dark:text-red-400" : "text-slate-400"}`}
            >
              ₹{budget.amount - budget.totalSpent} Remaining
            </h2>
          </div>
          <div className="w-full h-2 bg-slate-300 dark:bg-slate-700 rounded-full">
            <div
              className={`h-2 rounded-full ${isExceeded ? "bg-red-500" : "bg-indigo-600"}`}
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default BudgetItem;
