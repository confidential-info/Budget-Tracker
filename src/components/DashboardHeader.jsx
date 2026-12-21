//React Import
import { useState } from "react";

//Authorization Import i.e. Clerk
import { UserButton } from "@clerk/clerk-react";

//HeroIcon Import
import {
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";

//Theme Import
import { useTheme } from "../context/ThemeContext";

function DashboardHeader() {
  const [searchQuery, setSearchQuery] = useState("");
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="px-5 py-3 shadow-sm border-b border-gray-200 bg-white dark:bg-slate-900 dark:border-slate-700 flex justify-between items-center gap-4">
      <div className="relative flex-1 max-w-xl">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5 dark:text-slate-400" />
        <input
          type="text"
          placeholder="Search budgets..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:ring-indigo-400"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {isDark ? (
            <SunIcon className="size-5" />
          ) : (
            <MoonIcon className="size-5" />
          )}
        </button>
        <UserButton />
      </div>
    </div>
  );
}

export default DashboardHeader;
