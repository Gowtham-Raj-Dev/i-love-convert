"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "../hooks/useFavorites";

export default function FavoriteButton({ slug, variant = "icon", className = "" }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(slug);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(slug);
  };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`ilc-btn ilc-btn-secondary ${active ? "is-favorited" : ""} ${className}`}
        aria-pressed={active}
      >
        <Heart
          size={15}
          fill={active ? "var(--accent)" : "none"}
          color={active ? "var(--accent)" : "currentColor"}
        />
        <span>{active ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`ilc-fav-icon-btn ${active ? "is-active" : ""} ${className}`}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
      title={active ? "Remove bookmark" : "Bookmark tool"}
    >
      <Heart size={16} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
