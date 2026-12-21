import {
  BuildingLibraryIcon,
  ComputerDesktopIcon,
  ReceiptPercentIcon,
  ShieldCheckIcon,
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
    name: "Upgrades",
    icon: ShieldCheckIcon,
    path: "/dashboard/upgrade",
  },
];
