import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function MonthlyBarChart({ monthlyTrends = [] }) {
  const chartData = monthlyTrends.map((point) => ({
    month: point.label,
    spent: point.totalExpenses,
    amount: point.totalBudget,
  }));

  if (chartData.length === 0) {
    return (
      <div className="border border-line-primary rounded-lg p-5 bg-surface-card text-content-primary">
        <h2 className="font-bold text-lg">Monthly Overview</h2>
        <p className="text-content-muted mt-4">No expense data available</p>
      </div>
    );
  }

  return (
    <div className="border border-line-primary rounded-lg p-5 bg-surface-card text-content-secondary [&_.recharts-text]:fill-current">
      <h2 className="font-bold text-lg text-content-primary">
        Monthly Overview
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 7 }}>
          <XAxis dataKey="month" tick={{ fill: "currentColor" }} />
          <YAxis tick={{ fill: "currentColor" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-primary)",
              color: "var(--text-primary)",
            }}
            labelStyle={{ color: "var(--text-primary)" }}
          />
          <Legend />
          <Bar dataKey="spent" fill="var(--chart-1)" name="Monthly Spent" />
          <Bar dataKey="amount" fill="var(--chart-2)" name="Monthly Amount" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyBarChart;
