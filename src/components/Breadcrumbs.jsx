import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav className="ilc-breadcrumbs" aria-label="Breadcrumb">
      <Link href="/" className="ilc-crumb-link">
        <Home size={13} aria-hidden="true" />
        <span>Studio</span>
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const target = item.url || item.href || "/";
        return (
          <span key={idx} className="ilc-crumb-segment">
            <ChevronRight size={13} className="ilc-crumb-sep" aria-hidden="true" />
            {isLast ? (
              <span className="ilc-crumb-current" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link href={target} className="ilc-crumb-link">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
