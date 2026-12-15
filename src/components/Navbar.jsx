"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Clock, Heart, Menu, Search, X } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { categories, tools } from "../data/tools";
import { CATEGORY_STYLE, NAV_GROUPS, catVars } from "../lib/site";
import { categoryIcon, toolIcon } from "../lib/toolIcons";
import { useFavorites } from "../hooks/useFavorites";

const toolsIn = (catId) => tools.filter((t) => t.category === catId);
const catById = (id) => categories.find((c) => c.id === id);

function openSearch() {
  window.dispatchEvent(new Event("ilc-open-command"));
}

function MenuToolLink({ tool, onNavigate }) {
  const Icon = toolIcon(tool.slug, tool.category);
  return (
    <Link href={`/tools/${tool.category}/${tool.slug}/`} className="tk-menu-tool" style={catVars(tool.category)} onClick={onNavigate}>
      <span className="tk-menu-tool-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      <span className="tk-menu-tool-name">{tool.name}</span>
      {tool.isNew ? <span className="tk-new-badge">New</span> : null}
    </Link>
  );
}

function MegaPanel({ group, onNavigate }) {
  const count = group.sections.reduce((a, id) => a + toolsIn(id).length, 0);
  const wide = group.sections.length === 1;
  return (
    <div className="tk-mega" role="region" aria-label={`${group.label} menu`}>
      <div className="ilc-container tk-mega-inner">
        <aside className="tk-mega-aside">
          <span className="tk-mega-kicker">{count} tools</span>
          <h3>{group.label}</h3>
          <p>{group.blurb}</p>
          <div className="tk-mega-cats">
            {group.sections.map((id) => {
              const cat = catById(id);
              const Icon = categoryIcon(id);
              return (
                <Link key={id} href={`/category/${id}/`} className="tk-mega-cat" style={catVars(id)} onClick={onNavigate}>
                  <span className="tk-menu-tool-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <span>All {cat?.name}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </aside>
        <div className={`tk-mega-body ${wide ? "is-wide" : ""}`}>
          {group.sections.map((id) => {
            const cols = Math.min(3, Math.ceil(toolsIn(id).length / 7));
            return (
            <section key={id} className="tk-mega-section" style={{ flexGrow: cols, "--cols": cols }}>
              {!wide ? (
                <h4 className="tk-cat-text" style={catVars(id)}>
                  {catById(id)?.name}
                </h4>
              ) : null}
              <div className="tk-mega-grid">
                {toolsIn(id).map((t) => (
                  <MenuToolLink key={t.slug} tool={t} onNavigate={onNavigate} />
                ))}
              </div>
            </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { favorites } = useFavorites();
  const [open, setOpen] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState("pdf");
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef(null);
  const openedAt = useRef(0);
  const headerRef = useRef(null);

  const closeAll = () => {
    setOpen(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    closeAll();
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e) => e.key === "Escape" && closeAll();
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const hoverOpen = (id) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    clearTimeout(closeTimer.current);
    if (id) openedAt.current = Date.now();
    setOpen(id);
  };
  // A click right after hover-open keeps the menu open instead of closing it again.
  const clickToggle = (id) => {
    if (open === id && Date.now() - openedAt.current > 400) {
      setOpen(null);
    } else {
      openedAt.current = Date.now();
      setOpen(id);
    }
  };
  const hoverClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  const activeGroup = NAV_GROUPS.find((g) => g.id === open);
  const currentCat = pathname?.match(/^\/(?:tools|category)\/([^/]+)/)?.[1];

  return (
    <>
      <header ref={headerRef} className={`tk-header ${scrolled || open ? "is-raised" : ""}`} onMouseLeave={hoverClose} onMouseEnter={() => clearTimeout(closeTimer.current)}>
        <div className="ilc-container tk-header-inner">
          <Link href="/" className="tk-brand" aria-label="CodeLove Toolkit home">
            <Logo size={32} />
          </Link>

          <nav className="tk-nav" aria-label="Tool categories">
            {NAV_GROUPS.map((g) => {
              const isCurrent = currentCat && g.sections.includes(currentCat);
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`tk-nav-btn ${open === g.id ? "is-open" : ""} ${isCurrent ? "is-current" : ""}`}
                  aria-expanded={open === g.id}
                  aria-haspopup="true"
                  onMouseEnter={() => hoverOpen(g.id)}
                  onClick={() => clickToggle(g.id)}
                >
                  <span>{g.label}</span>
                  <ChevronDown size={15} className="tk-nav-chevron" aria-hidden="true" />
                </button>
              );
            })}
            <Link href="/tools/" className={`tk-nav-btn ${pathname === "/tools/" ? "is-current" : ""}`} onMouseEnter={() => hoverOpen(null)}>
              All tools
            </Link>
          </nav>

          <div className="tk-header-actions">
            <button type="button" className="tk-search-btn" onClick={openSearch} aria-label="Search tools (Ctrl+K)">
              <Search size={16} aria-hidden="true" />
              <span className="tk-search-label">Search {tools.length} tools</span>
              <kbd className="tk-kbd">Ctrl K</kbd>
            </button>
            <Link
              href="/favorites/"
              className={`ilc-icon-btn tk-header-icon tk-hide-sm ${pathname === "/favorites/" ? "is-active" : ""}`}
              aria-label={`Favorites (${favorites.length})`}
              title="Favorites"
            >
              <Heart size={18} aria-hidden="true" />
              {favorites.length > 0 ? <span className="ilc-count-badge">{favorites.length}</span> : null}
            </Link>
            <ThemeToggle className="tk-header-icon" />
            <button type="button" className="ilc-icon-btn tk-header-icon tk-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu size={20} />
            </button>
          </div>
        </div>

        {activeGroup ? <MegaPanel group={activeGroup} onNavigate={closeAll} /> : null}
      </header>

      {open ? <div className="tk-mega-scrim" aria-hidden="true" onClick={() => setOpen(null)} /> : null}

      {mobileOpen ? <div className="ilc-drawer-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" /> : null}
      <aside className={`tk-drawer ${mobileOpen ? "is-open" : ""}`} aria-label="Menu" aria-hidden={!mobileOpen}>
        <div className="tk-drawer-head">
          <Link href="/" onClick={closeAll}>
            <Logo size={30} />
          </Link>
          <button type="button" className="ilc-icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="tk-drawer-body">
          <button
            type="button"
            className="tk-drawer-search"
            onClick={() => {
              setMobileOpen(false);
              openSearch();
            }}
          >
            <Search size={16} aria-hidden="true" />
            <span>Search {tools.length} tools...</span>
          </button>

          {NAV_GROUPS.map((g) => {
            const expanded = mobileGroup === g.id;
            return (
              <div key={g.id} className={`tk-acc ${expanded ? "is-open" : ""}`}>
                <button type="button" className="tk-acc-btn" aria-expanded={expanded} onClick={() => setMobileGroup(expanded ? null : g.id)}>
                  <span>{g.label}</span>
                  <span className="tk-acc-count">{g.sections.reduce((a, id) => a + toolsIn(id).length, 0)}</span>
                  <ChevronDown size={16} className="tk-nav-chevron" aria-hidden="true" />
                </button>
                {expanded ? (
                  <div className="tk-acc-body">
                    {g.sections.map((id) => (
                      <div key={id}>
                        {g.sections.length > 1 ? <div className="tk-acc-sub">{CATEGORY_STYLE[id]?.short}</div> : null}
                        <div className="tk-acc-grid">
                          {toolsIn(id).map((t) => (
                            <MenuToolLink key={t.slug} tool={t} onNavigate={closeAll} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}

          <div className="tk-drawer-links">
            <Link href="/tools/" onClick={closeAll}>
              All {tools.length} tools
            </Link>
            <Link href="/favorites/" onClick={closeAll}>
              <Heart size={15} /> Favorites {favorites.length ? `(${favorites.length})` : ""}
            </Link>
            <Link href="/recently-used/" onClick={closeAll}>
              <Clock size={15} /> Recently used
            </Link>
            <Link href="/about/" onClick={closeAll}>
              About
            </Link>
            <Link href="/contact/" onClick={closeAll}>
              Contact
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
