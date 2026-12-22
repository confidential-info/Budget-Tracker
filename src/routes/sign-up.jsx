//Authorization Import i.e. Clerk
import { SignUp } from "@clerk/clerk-react";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-4">
      <SignUp path="/sign-up" />
    </div>
  );
}
