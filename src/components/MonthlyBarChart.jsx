import React from 'react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function MonthlyBarChart({ expenseList, budgetList }) {
  const monthlyData = {};
  
  // Group expenses by month
  expenseList.forEach(expense => {
    if (!expense.createdAt) return;
    
    const parts = expense.createdAt.split('/');
    if (parts.length !== 3) return;
    
    const [day, month, year] = parts;
    const monthIndex = parseInt(month, 10) - 1;
    const monthKey = `${year}-${month.padStart(2, '0')}`;
    const displayMonth = `${monthNames[monthIndex]} ${year}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: displayMonth,
        spent: 0,
        amount: 0
      };
    }
    monthlyData[monthKey].spent += Number(expense.amount);
  });
  
  // Calculate total budget amount
  const totalBudget = budgetList.reduce((sum, budget) => sum + Number(budget.amount), 0);
  
  // Add budget amount to each month
  Object.keys(monthlyData).forEach(month => {
    monthlyData[month].amount = totalBudget;
  });
  
  // Convert to array and sort by month key (YYYY-MM)
  const chartData = Object.entries(monthlyData)
    .map(([key, value]) => ({ ...value, sortKey: key }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  
  if (chartData.length === 0) {
    return (
      <div className="border rounded-lg p-5 bg-white dark:bg-slate-800 dark:border-slate-700">
        <h2 className="font-bold text-lg">Monthly Overview</h2>
        <p className="text-gray-500 dark:text-slate-400 mt-4">No expense data available</p>
      </div>
    );
  }
  
  return (
    <div className='border rounded-lg p-5 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-600 dark:text-slate-300 [&_.recharts-text]:fill-current'>
      <h2 className='font-bold text-lg text-slate-900 dark:text-slate-100'>Monthly Overview</h2>
      <ResponsiveContainer width={'100%'} height={300}>
        <BarChart data={chartData} margin={{top:7}} >
          <XAxis dataKey='month' tick={{ fill: "currentColor" }}/>
          <YAxis tick={{ fill: "currentColor" }}/>
          <Tooltip />
          <Legend />
          <Bar dataKey='spent' fill='rgb(79, 70, 229)' name="Monthly Spent"/>
          <Bar dataKey="amount" fill='rgb(129, 140, 248)' name="Monthly Amount"/>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MonthlyBarChart;