"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) {
    return <div className="text-sm font-medium">Home</div>;
  }

  const breadcrumbs = [{ label: "Home", href: "/" }];
  let path = "";

  segments.forEach((segment, i) => {
    path += `/${segment}`;
    const label = segment.charAt(0).toUpperCase() + segment.slice(1);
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
