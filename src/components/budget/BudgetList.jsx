import BudgetItem from "./BudgetItem";

function BudgetList({ budgets = [], onRefresh, emptyMessage = "No budgets found. Create your first budget!" }) {
  return (
    <div className="mt-7">
      {budgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((budget) => (
            <BudgetItem key={budget.id} budget={budget} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-slate-50 rounded-lg border-2 border-dashed dark:bg-slate-800 dark:border-slate-700">
          <p className="text-gray-500 dark:text-slate-400 text-lg">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
}

export default BudgetList;