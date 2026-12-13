import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your Wooty account.",
};

export default function SignInPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
        <SignIn />
      </Suspense>
    </div>
  );
}
