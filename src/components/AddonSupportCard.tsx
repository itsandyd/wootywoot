import Link from "next/link";
import { Coffee } from "lucide-react";
import { hasTipJar, siteConfig } from "@/site.config";

export function shouldShowAddonSupportCard(
  official: boolean,
  tipUrlOverride?: string | undefined | null,
): boolean {
  if (!official) {
    return false;
  }
  return arguments.length >= 2 ? hasTipJar(tipUrlOverride) : hasTipJar();
}

export function AddonSupportCard({ official }: { official: boolean }) {
  if (!shouldShowAddonSupportCard(official)) {
    return null;
  }

  return (
    <section className="wooty-card p-5">
      <div className="flex items-center gap-2">
        <Coffee className="h-4 w-4 text-gold" aria-hidden="true" />
        <h2 className="text-lg font-bold text-ink">Support Wooty</h2>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Every Wooty add-on is 100% free and open source. If this one saved you
        time, you can leave an optional one-time tip — no perks or paywalls.
      </p>
      <Link
        href={siteConfig.support.tipPath}
        className="wooty-btn-surface mt-3.5 w-full px-3.5 py-2 text-xs"
      >
        <span>Visit Tip Jar</span>
      </Link>
    </section>
  );
}
