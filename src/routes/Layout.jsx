// React Routers
import React, { useEffect } from "react";
import SideNav from "../components/SideNav";

//Component Imports
import DashboardHeader from "../components/DashboardHeader";

//Authorisation Import i.e. Clerk
import { useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../hooks/useApi";

function Layout({ children, isCollapsed = false, onToggleSideNav }) {
  const { user } = useUser();
  const navigate = useNavigate();
  const request = useApi();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    const initializeUser = async () => {
      try {
        // Create/confirm the local users row for this Clerk user.
        await request("/api/v1/auth/sync", { method: "POST" });

        const budgets = await request("/api/v1/budgets?limit=1");

        if (!cancelled && Array.isArray(budgets) && budgets.length === 0) {
          navigate("/dashboard/budgets");
        }
      } catch (err) {
        console.error("Failed to initialize user:", err);
      }
    };

    initializeUser();

    return () => {
      cancelled = true;
    };
  }, [request, userId, navigate]);

  return (
    <div className="min-h-screen bg-surface-primary text-content-primary">
      <div
        className={`fixed md:block hidden transition-all duration-300 ${
          isCollapsed ? "md:w-20" : "md:w-64"
        }`}
      >
        <SideNav isCollapsed={isCollapsed} onToggle={onToggleSideNav} />
      </div>
      <div
        className={`transition-all duration-300 ${
          isCollapsed ? "md:ml-20" : "md:ml-64"
        }`}
      >
        <DashboardHeader />
        {children}
      </div>
    </div>
  );
}

export default Layout;
