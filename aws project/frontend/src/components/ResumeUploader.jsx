import { useMemo, useRef, useState } from "react";
import { Button } from "./ui.jsx";

export function ResumeUploader({ resume, onResumeChange, onError }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const [success, setSuccess] = useState(false);

  const preview = useMemo(() => {
    const text = resume.trim();
    if (!text) return "Upload or paste a resume to preview the first lines.";
    return text.split("\n").slice(0, 8).join("\n");
  }, [resume]);

  function readFile(file) {
    if (!file) return;
    const reader = new FileReader();

    reader.onload = () => {
      onResumeChange(String(reader.result || ""));
      setFileInfo({ name: file.name, size: file.size });
      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 1600);
    };
    reader.onerror = () => {
      onError("Could not read this file. Paste the resume text instead.");
    };
    reader.readAsText(file);
  }

  function onDrop(event) {
    event.preventDefault();
    setDragging(false);
    readFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="grid gap-4">
      <div
        className={`rounded-lg border-2 border-dashed p-5 text-center transition ${
          dragging
            ? "border-emerald-500 bg-emerald-50"
            : "border-zinc-300 bg-zinc-50"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          accept=".txt,.md,.csv"
          className="hidden"
          onChange={(event) => readFile(event.target.files?.[0])}
          ref={inputRef}
          type="file"
        />
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500 text-lg font-black text-white">
          CV
        </div>
        <p className="text-sm font-black text-zinc-950">
          Drag and drop resume text
        </p>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Supports `.txt`, `.md`, and `.csv` for a lightweight upload flow.
        </p>
        <Button
          className="mt-4"
          onClick={() => inputRef.current?.click()}
          variant="secondary"
        >
          Choose file
        </Button>
        {fileInfo ? (
          <p className="mt-3 text-xs font-bold text-emerald-700">
            {fileInfo.name} uploaded, {Math.max(1, Math.round(fileInfo.size / 1024))} KB
          </p>
        ) : null}
        {success ? (
          <p className="mt-3 animate-pulse text-sm font-black text-emerald-700">
            Upload complete
          </p>
        ) : null}
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-3">
        <p className="mb-2 text-xs font-bold uppercase text-zinc-500">
          File preview
        </p>
        <pre className="max-h-44 overflow-auto whitespace-pre-wrap text-sm leading-6 text-zinc-700">
          {preview}
        </pre>
      </div>
    </div>
  );
}
