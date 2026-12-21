// React Routers
import React, { useEffect } from 'react'
import SideNav from '../components/SideNav';

//Component Imports
import DashboardHeader from '../components/DashboardHeader';

//Database Import
import { eq } from 'drizzle-orm';

//Authorisation Import i.e. Clerk
import { useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { db } from '../utils/dbConfig';
import { Budgets } from '../utils/schema';

function Layout({ children, isCollapsed = false, onToggleSideNav }) {
  const {user} = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    user&&checkUserBudgets();
  }, [user]);
  const checkUserBudgets = async () => {
    const result = await db.select().from(Budgets).where(eq(Budgets.createdBy,user?.primaryEmailAddress.emailAddress));
    if(result?.length===0)
    {
      navigate('/dashboard/budgets');
    }
  }
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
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
  )
}

export default Layout;