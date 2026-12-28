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
