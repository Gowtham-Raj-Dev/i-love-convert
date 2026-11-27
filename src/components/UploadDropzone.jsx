"use client";

import { useState, useRef } from "react";
import { Upload } from "lucide-react";

export default function UploadDropzone({
  onFilesSelected,
  accept = "*/*",
  multiple = false,
  title = "Drag & drop your file here, or click to browse",
  hint = "Processed locally in your browser",
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    onFilesSelected(multiple ? arr : arr[0]);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`ilc-dropzone ${dragging ? "is-dragging" : ""}`}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer?.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="ilc-sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <span className="ilc-dropzone-icon" aria-hidden="true">
        <Upload size={22} />
      </span>
      <p className="ilc-dropzone-title">{title}</p>
      <p className="ilc-dropzone-hint">{hint}</p>
    </div>
  );
}
