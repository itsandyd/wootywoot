import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { NOINDEX_ROBOTS } from "@/lib/metadata";

export const metadata: Metadata = {
  title: "Join Wooty",
  description: "Create a free Wooty account to save guides, comment, and submit projects.",
  robots: NOINDEX_ROBOTS,
};

export default function SignUpPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
        <SignUp />
      </Suspense>
    </div>
  );
}
