import {
  BellIcon,
  BuildingLibraryIcon,
  ComputerDesktopIcon,
  ReceiptPercentIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

export const menuList = [
  {
    id: 1,
    name: "Dashboard",
    icon: ComputerDesktopIcon,
    path: "/dashboard",
  },
  {
    id: 2,
    name: "Budgets",
    icon: BuildingLibraryIcon,
    path: "/dashboard/budgets",
  },
  {
    id: 3,
    name: "Expenses",
    icon: ReceiptPercentIcon,
    path: "/dashboard/expenses",
  },
  {
    id: 4,
    name: "Notifications",
    icon: BellIcon,
    path: "/dashboard/notifications",
  },
  {
    id: 5,
    name: "Upgrades",
    icon: ShieldCheckIcon,
    path: "/dashboard/upgrade",
  },
  {
    id: 6,
    name: "Profile",
    icon: UserCircleIcon,
    path: "/dashboard/profile",
  },
];

export const topMenuList = [
  {
    id: 1,
    name: "Dashboard",
    icon: ComputerDesktopIcon,
    path: "/dashboard",
  },
  {
    id: 2,
    name: "Budgets",
    icon: BuildingLibraryIcon,
    path: "/dashboard/budgets",
  },
  {
    id: 3,
    name: "Expenses",
    icon: ReceiptPercentIcon,
    path: "/dashboard/expenses",
  },
  {
    id: 4,
    name: "Upgrades",
    icon: ShieldCheckIcon,
    path: "/dashboard/upgrade",
  },
];

export const bottomMenuList = [
  {
    id: 1,
    name: "Notifications",
    icon: BellIcon,
    path: "/dashboard/notifications",
  },
  {
    id: 2,
    name: "Profile",
    icon: UserCircleIcon,
    path: "/dashboard/profile",
  },
];

export const upgradeList = [
  {
    id: 1,
    title: "Export Reports",
    description:
      "Download your budgets and expenses as a spreadsheet for offline analysis, reporting, or personal record keeping.",
    status: "In Progress",
  },
  {
    id: 2,
    title: "Salary Setup",
    description:
      "Setting up a salary for the month so that budget does not exceed the salary and expenses-budget-salary are synchronized.",
    status: "Planned",
  },
  {
    id: 3,
    title: "Email/SMS Notification",
    description:
      "Alert notification sent to either email/sms for any budget exceed.",
    status: "Planned",
  },
  {
    id: 4,
    title: "CSV Import",
    description:
      "Importing CSV or bank statement and aligning with budgets to prevent manual entry of a list of expenses.",
    status: "Planned",
  },
];

