//React and React-Router-Dom Import
import { Link, useLocation } from "react-router-dom";

//Authorization Import i.e. Clerk
import { UserButton, useUser } from "@clerk/clerk-react";

//HeroIcon Import
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from "@heroicons/react/24/outline";

import { menuList } from "../data";

function SideNav({ isCollapsed = false, onToggle }) {
  const { user } = useUser();

  const path = useLocation();
  const pathName = path.pathname;

  return (
    <div
      className={`h-screen border-r border-gray-200 bg-white text-gray-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 shadow-sm flex flex-col transition-all duration-300 ${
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
          className="p-2 rounded-md text-gray-500 hover:bg-blue-100 hover:text-indigo-700 cursor-pointer dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
        >
          {isCollapsed ? (
            <ChevronDoubleRightIcon className="size-5" />
          ) : (
            <ChevronDoubleLeftIcon className="size-5" />
          )}
        </button>
      </div>
      <div className="mt-5 flex-1">
        {menuList.map((menu) => (
          <Link
            key={menu.id}
            to={menu.path}
            title={isCollapsed ? menu.name : undefined}
          >
            <div
              className={`flex items-center text-gray-500 dark:text-slate-300 font-medium cursor-pointer rounded-md hover:bg-blue-100 hover:text-indigo-700 dark:hover:bg-slate-700 dark:hover:text-indigo-300 ${
                isCollapsed ? "justify-center px-2 py-4" : "gap-2 p-5"
              } ${
                pathName === menu.path
                  ? "text-indigo-700 bg-blue-100 dark:text-indigo-300 dark:bg-slate-700"
                  : ""
              }`}
            >
              <menu.icon className="size-5 shrink-0" />
              {!isCollapsed && <span>{menu.name}</span>}
            </div>
          </Link>
        ))}
      </div>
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
