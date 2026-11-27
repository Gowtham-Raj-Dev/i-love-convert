"use client";

import { Sparkles } from "lucide-react";

export function SplitStudio({ children, className = "" }) {
  return <div className={`ilc-split-studio ${className}`}>{children}</div>;
}

export function StudioPane({
  title,
  meta = "",
  actions = null,
  toolbar = null,
  footer = null,
  stageClassName = "",
  bodyMode = false,
  children,
}) {
  return (
    <section className="ilc-pane">
      <header className="ilc-pane-head">
        <div style={{ minWidth: 0 }}>
          <span className="ilc-pane-title">{title}</span>
          {meta ? <div className="ilc-pane-meta">{meta}</div> : null}
        </div>
        {actions ? <div className="ilc-pane-head-actions">{actions}</div> : null}
      </header>
      {toolbar}
      {bodyMode ? (
        <div className={`ilc-pane-body ${stageClassName}`}>{children}</div>
      ) : (
        <div className={`ilc-pane-stage ${stageClassName}`}>{children}</div>
      )}
      {footer ? <div className="ilc-pane-controls">{footer}</div> : null}
    </section>
  );
}

export function EmptyPreviewStage({
  icon = null,
  title = "Preview appears here",
  hint = "Upload a file or enter input on the left to inspect and download your result.",
}) {
  return (
    <div className="ilc-pane-empty">
      <span className="ilc-pane-empty-icon" aria-hidden="true">
        {icon || <Sparkles size={20} />}
      </span>
      <h4>{title}</h4>
      <p>{hint}</p>
    </div>
  );
}
