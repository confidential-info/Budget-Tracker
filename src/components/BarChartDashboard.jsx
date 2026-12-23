//PieChart Import i.e. Rechart
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
];

function PieChartDashboard({ categoryBreakdown = [] }) {
  const chartData = categoryBreakdown.map((category) => ({
    name: category.name,
    totalSpent: category.spent,
    amount: category.budgetAmount,
  }));

  if (chartData.length === 0) {
    return (
      <div className="border border-line-primary rounded-lg p-5 bg-surface-card text-content-primary">
        <h2 className="font-bold text-lg">Activities this month</h2>
        <p className="text-content-muted mt-4">No expenses this month</p>
      </div>
    );
  }

  return (
    <div className="border border-line-primary rounded-lg p-5 bg-surface-card text-content-secondary [&_.recharts-text]:fill-current">
      <h2 className="font-bold text-lg text-content-primary">
        Activities this month
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="totalSpent"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ name, value }) => `${name}: ₹${value}`}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => `₹${value}`}
            contentStyle={{
              backgroundColor: "var(--bg-card)",
              borderColor: "var(--border-primary)",
              color: "var(--text-primary)",
            }}
            labelStyle={{ color: "var(--text-primary)" }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PieChartDashboard;
