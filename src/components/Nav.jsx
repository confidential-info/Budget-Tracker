//React and React-Router-Dom Import
import { Link } from "react-router-dom";

//Authorization Import i.e. Clerk
import { UserButton, useUser } from "@clerk/clerk-react";

function Nav() {
  const { user, isSignedIn } = useUser();
  return (
    <header>
      <div className="p-5 flex justify-between border shadow-sm border-line-primary bg-surface-nav">
        <h3>Logo</h3>
        {isSignedIn ? (
          <UserButton />
        ) : (
          <Link to="/sign-in">
            <button className="inline-block rounded border border-button-default-border bg-button-default px-8 py-3 text-sm font-medium text-button-default-text hover:bg-transparent hover:text-content-accent focus:outline-none focus:ring-2 focus:ring-focus active:bg-button-default-hover">
              Get Started
            </button>
          </Link>
        )}
      </div>
    </header>
  );
}

export default Nav;
