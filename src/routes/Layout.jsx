// React Routers
import React from "react";
import SideNav from "../components/SideNav";

//Component Imports
import DashboardHeader from "../components/DashboardHeader";

function Layout({ children, isCollapsed = false, onToggleSideNav }) {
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
