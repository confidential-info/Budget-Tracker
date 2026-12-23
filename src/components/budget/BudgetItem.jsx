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
      <div className="p-5 rounded-lg border border-line-primary cursor-pointer hover:shadow-md h-[170px] bg-surface-card">
        {isExceeded ? (
          <h2 className="text-content-danger">
            *You are over limit. Please maintain them
          </h2>
        ) : null}
        <div className="flex gap-2 items-center justify-between">
          <div className="flex gap-2 items-center">
            <h2 className="text-2xl p-3 px-4 bg-surface-muted rounded-full">
              {budget.icon}
            </h2>
            <div className="text-left">
              <h2 className="font-bold">{budget.name}</h2>
              <h2 className="text-sm text-content-muted">{budget.totalItem} Item</h2>
            </div>
          </div>
          <h2 className="font-bold text-content-accent text-lg">
            ₹{budget.amount}
          </h2>
        </div>
        <div className="mt-5">
          <div className="flex justify-between item-center mb-3">
            <h2
              className={`text-xs ${isExceeded ? "text-content-danger" : "text-content-muted"}`}
            >
              ₹{budget.totalSpent ? budget.totalSpent : 0} Spent
            </h2>
            <h2
              className={`text-xs ${isExceeded ? "text-content-danger" : "text-content-muted"}`}
            >
              ₹{budget.amount - budget.totalSpent} Remaining
            </h2>
          </div>
          <div className="w-full h-2 bg-surface-muted rounded-full">
            <div
              className={`h-2 rounded-full ${isExceeded ? "bg-button-destructive" : "bg-button-default"}`}
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default BudgetItem;
