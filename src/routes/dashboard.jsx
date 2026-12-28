//React Import
import React, { useCallback, useEffect, useState } from "react";

//React Router Import
import { useNavigate } from "react-router-dom";

//Authorization Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";

//Component Import
import CardInfo from "../components/CardInfo";
import PieChartDashboard from "../components/BarChartDashboard";
import MonthlyBarChart from "../components/MonthlyBarChart";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";

function DashboardPage() {
  //Used for Fetching User Details from Clerk
  const { user } = useUser();
  const request = useApi();
  const navigate = useNavigate();
  const userId = user?.id;

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboard = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const [dashboardData] = await Promise.all([
        request(
          `/api/v1/dashboard?month=${currentMonth}&year=${currentYear}`,
        ),
      ]);

      // Preserve onboarding: users with no budgets at all go to the budget page.
      if (dashboardData?.hasAnyBudget === false) {
        navigate("/dashboard/budgets", { replace: true });
        return;
      }

      setDashboard(dashboardData);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [request, userId, currentMonth, currentYear, navigate]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="p-8 text-left">
      <h2 className="font-bold text-3xl">Hi, {user?.fullName} 👋</h2>
      <p className="text-content-muted">
        Here is your expense history, Start Managing
      </p>

      {error && (
        <div className="bg-alert-danger-bg border border-alert-danger-border text-alert-danger-text px-4 py-3 rounded mt-4">
          Error loading dashboard: {getApiErrorMessage(error)}
        </div>
      )}

      <CardInfo summary={dashboard?.summary} loading={loading && !dashboard} />

      {/* Bar charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        <PieChartDashboard
          categoryBreakdown={dashboard?.categoryBreakdown ?? []}
        />
        <MonthlyBarChart
          monthlyTrends={dashboard?.monthlyTrends ?? []}
        />
      </div>
    </div>
  );
}

export default DashboardPage;
