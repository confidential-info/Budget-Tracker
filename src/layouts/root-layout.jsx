import { Outlet } from "react-router-dom";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { ToastContainer } from "react-toastify";

export default function RootLayout() {
  return (
    <div>
      <header className="header">
        <SignedIn></SignedIn>
        <SignedOut></SignedOut>
      </header>
      <main>
        <Outlet />
      </main>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}
