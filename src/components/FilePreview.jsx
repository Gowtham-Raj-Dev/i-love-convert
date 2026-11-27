"use client";

import { FileText, Trash2 } from "lucide-react";
import { formatBytes } from "../lib/quickDropDetect";

export default function FilePreview({
  file,
  previewUrl = "",
  meta = "",
  onRemove,
}) {
  if (!file && !previewUrl) return null;

  return (
    <div className="ilc-file-preview">
      <div className="ilc-file-preview-main">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={file?.name || "Preview"}
            className="ilc-file-thumb"
          />
        ) : (
          <span className="ilc-file-badge-icon" aria-hidden="true">
            <FileText size={18} />
          </span>
        )}
        <div className="ilc-file-meta">
          <div className="ilc-file-name">{file?.name || "Loaded file"}</div>
          <div className="ilc-file-sub">
            {file?.size ? formatBytes(file.size) : ""}
            {meta ? ` · ${meta}` : ""}
          </div>
        </div>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="ilc-icon-btn ilc-btn-danger-ghost"
          aria-label="Remove file"
          title="Remove file"
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
}
