//SVG Icons Import i.e. HeroIcons
import {
  BanknotesIcon,
  ChartBarIcon,
  ReceiptPercentIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function CardInfo({ summary, loading = false }) {
  if (loading || !summary) {
    return (
      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="p-7 border border-line-primary rounded-lg h-[118px] bg-surface-skeleton animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  const hasBudgets = summary.budgetCount > 0;
  const isOverBudget = summary.remainingBudget < 0;
  const utilization = summary.budgetUtilization;

  const cards = [
    {
      label: "Total Budget",
      value: hasBudgets ? formatCurrency(summary.totalBudget) : "NA",
      sublabel: `${summary.budgetCount} ${
        summary.budgetCount === 1 ? "budget" : "budgets"
      }`,
      icon: BanknotesIcon,
      iconClass: "bg-icon-success text-content-inverse",
      valueClass: "text-content-success",
    },
    {
      label: "Total Spent",
      value: hasBudgets ? formatCurrency(summary.totalExpenses) : "NA",
      sublabel: `${summary.expenseCount} ${
        summary.expenseCount === 1 ? "expense" : "expenses"
      }`,
      icon: ReceiptPercentIcon,
      iconClass: "bg-icon-danger text-content-inverse",
      valueClass: "text-content-danger",
    },
    {
      label: "Remaining Budget",
      value: hasBudgets ? formatCurrency(summary.remainingBudget) : "NA",
      sublabel: isOverBudget ? "Over budget" : "Available to spend",
      icon: WalletIcon,
      iconClass: "bg-icon-accent text-content-inverse",
      valueClass: isOverBudget ? "text-content-danger" : "",
    },
    {
      label: "Budget Utilization",
      value: utilization === null ? "NA" : `${utilization}%`,
      sublabel: "Spent vs total budget",
      icon: ChartBarIcon,
      iconClass: "bg-icon-accent text-content-inverse",
      valueClass: utilization > 100 ? "text-content-danger" : "",
    },
  ];

  return (
    <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className="p-7 border border-line-primary rounded-lg flex items-center justify-between gap-4 bg-surface-card"
        >
          <div className="min-w-0">
            <h2 className="text-sm">{card.label}</h2>
            <h2 className={`font-bold text-2xl ${card.valueClass}`}>
              {card.value}
            </h2>
            <p className="text-xs text-content-muted mt-1">{card.sublabel}</p>
          </div>
          <card.icon
            className={`rounded-full ${card.iconClass} h-12 w-12 p-3 shrink-0`}
          />
        </div>
      ))}
    </div>
  );
}

export default CardInfo;
