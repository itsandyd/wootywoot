import Link from "next/link";
import { ArrowLeft, Compass, Puzzle } from "lucide-react";
import { TrollMascot } from "@/components/BrandMarks";
import { siteConfig } from "@/site.config";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6">
      <TrollMascot
        size={156}
        className="mb-6 drop-shadow-[0_10px_24px_rgba(12,6,28,0.45)]"
      />
      <span className="rounded-full border-2 border-outline bg-gold px-3 py-0.5 font-display text-xs font-bold text-[#1c1338]">
        404 · Wrong portal!
      </span>
      <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">
        That portal led to nowhere
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted sm:text-base">
        Even our friendly troll mage couldn&apos;t find this page. {siteConfig.brand.cheer}{" "}
        Let&apos;s get you back to a real capital city.
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="wooty-btn-gold px-5 py-2.5 text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back home</span>
        </Link>
        <Link href="/addons" className="wooty-btn-cream px-5 py-2.5 text-sm">
          <Puzzle className="h-4 w-4" aria-hidden="true" />
          <span>Browse add-ons</span>
        </Link>
        <Link href="/videos" className="wooty-btn-surface px-5 py-2.5 text-sm">
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Watch videos</span>
        </Link>
      </div>
    </div>
  );
}
