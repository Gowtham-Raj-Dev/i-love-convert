"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Heart,
  Clock,
  ChevronDown,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { categories } from "../data/tools";
import { useFavorites } from "../hooks/useFavorites";
import { useRecentTools } from "../hooks/useRecentTools";

const PRIMARY_LINKS = [
  { label: "All Tools", href: "/tools/" },
  { label: "Image", href: "/category/image-tools/" },
  { label: "PDF", href: "/category/document-tools/" },
  { label: "Developer", href: "/category/developer-tools/" },
  { label: "Text", href: "/category/text-tools/" },
  { label: "Color", href: "/category/color-tools/" },
];

const MORE_LINKS = [
  { label: "Vector & SVG Tools", href: "/category/vector-tools/" },
  { label: "Web & QR Tools", href: "/category/web-tools/" },
  { label: "Recently Used", href: "/recently-used/" },
  { label: "Favorites", href: "/favorites/" },
  { label: "About ILoveConvert", href: "/about/" },
  { label: "Community", href: "/community/" },
  { label: "Contact", href: "/contact/" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const { recentSlugs } = useRecentTools();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef(null);

  const closeMenus = () => {
    setMoreOpen(false);
    setMobileOpen(false);
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const openCommandPalette = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("ilc-open-command"));
    }
  };

  return (
    <>
      <header className="ilc-navbar">
        <div className="ilc-container ilc-nav-inner">
          <div className="ilc-nav-left">
            <Link href="/" className="ilc-brand-link" aria-label="ILoveConvert Home">
              <Logo size={30} />
            </Link>
          </div>

          <nav className="ilc-nav-center" aria-label="Main navigation">
            {PRIMARY_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/tools/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`ilc-nav-link ${active ? "is-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="ilc-more-wrap" ref={moreRef}>
              <button
                type="button"
                className={`ilc-nav-link ilc-nav-more-btn ${moreOpen ? "is-open" : ""}`}
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
              >
                <span>More</span>
                <ChevronDown size={14} className="ilc-more-chevron" />
              </button>

              {moreOpen && (
                <div className="ilc-more-menu" role="menu">
                  {MORE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="ilc-more-item"
                      role="menuitem"
                      onClick={closeMenus}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="ilc-nav-right">
            <button
              type="button"
              onClick={openCommandPalette}
              className="ilc-nav-search-btn"
              aria-label="Search tools (Ctrl+K)"
              title="Search tools (Ctrl+K)"
            >
              <Search size={16} aria-hidden="true" />
              <span className="ilc-nav-search-label">Search</span>
              <kbd className="ilc-nav-search-kbd">Ctrl K</kbd>
            </button>

            <Link
              href="/favorites/"
              className={`ilc-icon-btn ilc-badge-btn ${
                pathname === "/favorites/" ? "is-active" : ""
              }`}
              aria-label={`Favorites (${favorites.length})`}
              title="Favorites"
            >
              <Heart size={18} aria-hidden="true" />
              {favorites.length > 0 && (
                <span className="ilc-count-badge">{favorites.length}</span>
              )}
            </Link>

            <Link
              href="/recently-used/"
              className={`ilc-icon-btn ilc-badge-btn ilc-hide-xs ${
                pathname === "/recently-used/" ? "is-active" : ""
              }`}
              aria-label={`Recently used (${recentSlugs.length})`}
              title="Recently Used"
            >
              <Clock size={18} aria-hidden="true" />
              {recentSlugs.length > 0 && (
                <span className="ilc-count-dot" aria-hidden="true" />
              )}
            </Link>

            <ThemeToggle />

            <button
              type="button"
              className="ilc-icon-btn ilc-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="ilc-drawer-overlay"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`ilc-mobile-drawer ${mobileOpen ? "is-open" : ""}`}
        aria-label="Mobile navigation"
      >
        <div className="ilc-drawer-head">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            <Logo size={28} />
          </Link>
          <button
            type="button"
            className="ilc-icon-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="ilc-drawer-body">
          <div className="ilc-drawer-group">
            <Link href="/tools/" className="ilc-drawer-link" onClick={closeMenus}>
              All 54 Tools
            </Link>
            <Link href="/favorites/" className="ilc-drawer-link" onClick={closeMenus}>
              Favorites {favorites.length > 0 ? `(${favorites.length})` : ""}
            </Link>
            <Link href="/recently-used/" className="ilc-drawer-link" onClick={closeMenus}>
              Recently Used
            </Link>
          </div>

          <div className="ilc-drawer-section-label">Categories</div>
          <div className="ilc-drawer-group">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.id}/`}
                className="ilc-drawer-link"
                onClick={closeMenus}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="ilc-drawer-section-label">Studio</div>
          <div className="ilc-drawer-group">
            <Link href="/about/" className="ilc-drawer-link" onClick={closeMenus}>
              About ILoveConvert
            </Link>
            <Link href="/contact/" className="ilc-drawer-link" onClick={closeMenus}>
              Contact
            </Link>
            <Link href="/privacy-policy/" className="ilc-drawer-link" onClick={closeMenus}>
              Privacy Policy
            </Link>
            <Link href="/terms-of-service/" className="ilc-drawer-link" onClick={closeMenus}>
              Terms of Service
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
