//SVG Icons Import i.e. HeroIcons
import {
  BanknotesIcon,
  ReceiptPercentIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";

function CardInfo({ budgetList = [], expenseList = [] }) {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const monthlyBudgets = budgetList.filter(
    (budget) =>
      Number(budget.month) === currentMonth &&
      Number(budget.year) === currentYear,
  );

  const monthlyExpenses = expenseList.filter((expense) => {
    if (!expense.createdAt) return false;
    const parts = expense.createdAt.split("/");
    if (parts.length !== 3) return false;
    const [, month, year] = parts;
    return (
      parseInt(month, 10) === currentMonth &&
      parseInt(year, 10) === currentYear
    );
  });

  const hasBudgets = monthlyBudgets.length > 0;

  const totalBudget = hasBudgets
    ? monthlyBudgets.reduce((sum, budget) => sum + Number(budget.amount), 0)
    : null;
  const totalSpent = hasBudgets
    ? monthlyExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    : null;

  return (
    <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div className="p-7 border rounded-lg flex items-center justify-between bg-white dark:bg-slate-800 dark:border-slate-700">
        <div className="">
          <h2 className="text-sm">Total Budget</h2>
          <h2 className="font-bold text-2xl text-green-600 dark:text-green-400">
            {hasBudgets ? `₹${totalBudget}` : "NA"}
          </h2>
        </div>
        <BanknotesIcon className="rounded-full bg-green-600 text-white h-12 w-12 p-3" />
      </div>
      <div className="p-7 border rounded-lg flex items-center justify-between bg-white dark:bg-slate-800 dark:border-slate-700">
        <div className="">
          <h2 className="text-sm">Total Spent</h2>
          <h2 className="font-bold text-2xl text-red-600 dark:text-red-400">
            {hasBudgets ? `₹${totalSpent}` : "NA"}
          </h2>
        </div>
        <ReceiptPercentIcon className="rounded-full bg-red-600 text-white h-12 w-12 p-3" />
      </div>
      <div className="p-7 border rounded-lg flex items-center justify-between bg-white dark:bg-slate-800 dark:border-slate-700">
        <div className="">
          <h2 className="text-sm">No. of Budget</h2>
          <h2 className="font-bold text-2xl">
            {hasBudgets ? monthlyBudgets.length : "NA"}
          </h2>
        </div>
        <WalletIcon className="rounded-full bg-indigo-600 text-white h-12 w-12 p-3" />
      </div>
    </div>
  );
}

export default CardInfo;
