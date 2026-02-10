"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

function formatSegmentLabel(segment: string, index: number, allSegments: string[]): string {
  // Handle special cases
  if (segment === "new") return "New Project";
  if (segment === "projects") return "Projects";
  if (segment === "agents") return "Agent";
  if (segment === "sessions") return "Session";

  // Handle UUIDs and IDs (just show first 8 chars)
  if (segment.length > 20 && /^[a-f0-9-]+$/.test(segment)) {
    return segment.substring(0, 8) + "...";
  }

  // Handle agent slugs (convert kebab-case to readable)
  if (segment.startsWith("bmm-") || segment.startsWith("bmad-")) {
    return segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  // Default: capitalize first letter
  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return <div className="text-sm font-medium">Projects</div>;
  }

  const breadcrumbs = [{ label: "Projects", href: "/" }];
  let path = "";

  segments.forEach((segment, i) => {
    path += `/${segment}`;
    const label = formatSegmentLabel(segment, i, segments);

    // Skip route prefixes that don't have their own pages
    if (segment === "projects" || segment === "agents" || segment === "sessions") {
      return;
    }

    breadcrumbs.push({ label, href: path });
  });

  return (
    <nav className="flex items-center gap-2 text-sm">
      {breadcrumbs.map((crumb, i) => (
        <Fragment key={crumb.href}>
          {i > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
          {i === breadcrumbs.length - 1 ? (
            <span className="font-medium">{crumb.label}</span>
          ) : (
            <Link
              href={crumb.href}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
