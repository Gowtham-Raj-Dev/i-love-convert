import Link from "next/link";
import {
  Image as ImageIcon,
  Sparkles,
  FileText,
  Code2,
  AlignLeft,
  Palette,
  QrCode,
  ArrowRight,
  Cpu,
} from "lucide-react";
import { CATEGORY_STYLE } from "../lib/site";

const ICON_MAP = {
  "image-tools": ImageIcon,
  "vector-tools": Sparkles,
  "document-tools": FileText,
  "developer-tools": Code2,
  "text-tools": AlignLeft,
  "color-tools": Palette,
  "web-tools": QrCode,
};

export default function CategoryCard({ category, count }) {
  const meta = CATEGORY_STYLE[category.id] || {
    short: category.name,
    color: "#5B4EE8",
    tint: "rgba(91, 78, 232, 0.1)",
  };
  const Icon = ICON_MAP[category.id] || Cpu;

  return (
    <Link
      href={`/category/${category.id}/`}
      className="ilc-category-card"
      style={{
        "--cat-color": meta.color,
        "--cat-tint": meta.tint,
        "--cat-dark-color": meta.darkColor || meta.color,
        "--cat-dark-tint": meta.darkTint || meta.tint,
      }}
    >
      <div className="ilc-category-card-head">
        <span className="ilc-category-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        <span className="ilc-category-count">
          {count} {count === 1 ? "tool" : "tools"}
        </span>
      </div>
      <h3 className="ilc-category-title">{category.name}</h3>
      <p className="ilc-category-desc">{category.desc}</p>
      <span className="ilc-category-link">
        <span>View all</span>
        <ArrowRight size={14} className="ilc-category-arrow" aria-hidden="true" />
      </span>
    </Link>
  );
}
