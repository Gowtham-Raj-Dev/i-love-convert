"use client";

import { useState } from "react";
import Link from "next/link";
import { categories, tools } from "../data/tools";
import { CATEGORY_STYLE, catVars } from "../lib/site";
import { categoryIcon } from "../lib/toolIcons";
import ToolCard from "./ToolCard";

const ORDER = ["document-tools", "image-tools", "developer-tools", "text-tools", "color-tools", "vector-tools", "web-tools"];

export default function HomeToolExplorer() {
  const [tab, setTab] = useState("all");
  const newCount = tools.filter((t) => t.isNew).length;
  const tabs = [
    { id: "all", label: "All", count: tools.length },
    { id: "new", label: "New", count: newCount },
    ...ORDER.map((id) => ({ id, label: CATEGORY_STYLE[id]?.short || id, count: tools.filter((t) => t.category === id).length })),
  ];

  const groups =
    tab === "all"
      ? ORDER.map((id) => ({ id, list: tools.filter((t) => t.category === id) }))
      : tab === "new"
      ? [{ id: "new", list: tools.filter((t) => t.isNew) }]
      : [{ id: tab, list: tools.filter((t) => t.category === tab) }];

  return (
    <div>
      <div className="tk-tabs" role="tablist" aria-label="Filter tools">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tk-tab ${tab === t.id ? "is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            <span className="tk-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {groups.map((g) => {
        const cat = categories.find((c) => c.id === g.id);
        const Icon = cat ? categoryIcon(g.id) : null;
        return (
          <div key={g.id} className="tk-explorer-group">
            {tab === "all" && cat ? (
              <div className="tk-explorer-head" style={catVars(g.id)}>
                <span className="tk-tool-icon is-xs" aria-hidden="true">
                  <Icon size={15} />
                </span>
                <h3>{cat.name}</h3>
                <Link href={`/category/${g.id}/`} className="tk-explorer-more">
                  View all
                </Link>
              </div>
            ) : null}
            <div className="tk-compact-grid">
              {g.list.map((t) => (
                <ToolCard key={t.slug} tool={t} compact showCategory={tab === "new"} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
