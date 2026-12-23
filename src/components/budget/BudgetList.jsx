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
        <div className="text-center py-12 bg-surface-secondary rounded-lg border-2 border-dashed border-line-primary">
          <p className="text-content-muted text-lg">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
}

export default BudgetList;