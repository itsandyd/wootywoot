import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/metadata";
import { AdminClient } from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Manage Wooty games, active game, add-ons, guides, resources, and community submissions.",
  robots: NOINDEX_ROBOTS,
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <AdminClient />
    </div>
  );
}
