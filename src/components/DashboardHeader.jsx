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
    <div className="px-5 py-3 shadow-sm border-b border-line-primary bg-surface-nav flex justify-between items-center gap-4">
      <div className="relative flex-1 max-w-xl">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted size-5" />
        <input
          type="text"
          placeholder="Search budgets..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-line-input rounded-lg text-sm bg-surface-input text-content-primary placeholder:text-content-placeholder focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent"
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="p-2 rounded-lg border border-line-input text-content-secondary hover:bg-surface-hover"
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
