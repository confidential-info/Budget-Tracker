//React and React-Router-Dom Import
import { Link, useLocation } from "react-router-dom";

//Authorization Import i.e. Clerk
import { UserButton, useUser } from "@clerk/clerk-react";

//HeroIcon Import
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from "@heroicons/react/24/outline";

import { topMenuList, bottomMenuList } from "../data";

function NavItems({ items, isCollapsed, pathName }) {
  return items.map((menu) => (
    <Link
      key={menu.id}
      to={menu.path}
      title={isCollapsed ? menu.name : undefined}
    >
      <div
        className={`flex items-center text-content-secondary font-medium cursor-pointer rounded-md hover:bg-surface-accent hover:text-content-accent-strong ${
          isCollapsed ? "justify-center px-2 py-4" : "gap-2 p-5"
        } ${
          pathName === menu.path
              ? "text-content-accent-strong bg-surface-accent"
            : ""
        }`}
      >
        <menu.icon className="size-5 shrink-0" />
        {!isCollapsed && <span>{menu.name}</span>}
      </div>
    </Link>
  ));
}

function SideNav({ isCollapsed = false, onToggle }) {
  const { user } = useUser();

  const path = useLocation();
  const pathName = path.pathname;

  return (
    <div
      className={`h-screen border-r border-line-primary bg-surface-nav text-content-primary shadow-sm flex flex-col transition-all duration-300 ${
        isCollapsed ? "p-2" : "p-5"
      }`}
    >
      <div
        className={`flex items-center ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!isCollapsed && <h1 className="font-bold text-lg">Logo</h1>}
        <button
          onClick={onToggle}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-2 rounded-md text-content-secondary hover:bg-surface-accent hover:text-content-accent-strong cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronDoubleRightIcon className="size-5" />
          ) : (
            <ChevronDoubleLeftIcon className="size-5" />
          )}
        </button>
      </div>
      <nav
        aria-label="Sidebar navigation"
        className="mt-5 min-h-0 flex-1 flex-col justify-between"
      >
        <div>
          <NavItems
            items={topMenuList}
            isCollapsed={isCollapsed}
            pathName={pathName}
          />
        </div>

        <div className="mt-3 border-t border-line-primary pt-3">
          <NavItems
            items={bottomMenuList}
            isCollapsed={isCollapsed}
            pathname={pathName}
          />
        </div>
      </nav>
      <div
        className={`mt-auto flex gap-2 p-2 items-center ${
          isCollapsed ? "justify-center" : ""
        }`}
      >
        <UserButton />
        {!isCollapsed && (
          <span className="text-sm font-medium truncate">{user?.fullName}</span>
        )}
      </div>
    </div>
  );
}

export default SideNav;
