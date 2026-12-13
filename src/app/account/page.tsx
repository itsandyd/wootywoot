import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/metadata";
import { AccountClient } from "@/components/AccountClient";

export const metadata: Metadata = {
  title: "Account",
  description:
    "Manage your Wooty profile, saved videos and guides, and community submissions.",
  robots: NOINDEX_ROBOTS,
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <AccountClient />
    </div>
  );
}
