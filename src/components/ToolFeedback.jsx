"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, MessageSquare, Send, XCircle } from "lucide-react";

/* Same Firestore "community" collection as the /community board, so every
   report shows up there and in the admin dashboard. One tool = one page path. */
const PROJECT = "codelove-analytics";
const API_KEY = "AIzaSyDxvgBOnJBPpUNgoYk_8Dpk85ahxMrqv5I";
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const SITE_KEY = "iloveconvert.codelove.in"; // old name kept as the data key, same as /community

function getVid() {
  try {
    let v = localStorage.getItem("cl_vid") || "";
    if (!v) {
      v = (Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9]/g, "").slice(0, 20);
      localStorage.setItem("cl_vid", v);
    }
    return v.slice(0, 40);
  } catch {
    return "";
  }
}

function getAuthorSecret() {
  try {
    let s = localStorage.getItem("cl_comm_secret_v1") || "";
    if (!/^[a-f0-9]{32,64}$/.test(s)) {
      const arr = new Uint8Array(24);
      crypto.getRandomValues(arr);
      s = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("cl_comm_secret_v1", s);
    }
    return s;
  } catch {
    return "fallback-session-key-000000000000";
  }
}

async function sha256Hex(input) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "";
}

async function makeOwnerHash(docId) {
  const proof = await sha256Hex(`${getAuthorSecret()}:${docId}:0`);
  return proof ? sha256Hex(proof) : "";
}

function genId() {
  const rand = Math.random().toString(36).slice(2, 10);
  return `m_${Date.now().toString(36)}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}

function relTime(ms) {
  if (!ms) return "just now";
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function parse(doc) {
  const f = doc?.fields;
  if (!f) return null;
  const s = (k, d = "") => (typeof f[k]?.stringValue === "string" ? f[k].stringValue : d);
  const t = (k) => Date.parse(f[k]?.timestampValue || "") || 0;
  return {
    id: (doc.name || "").split("/").pop(),
    name: s("name", "Visitor"),
    category: s("category", "feedback"),
    message: s("message"),
    reply: s("reply"),
    replyBy: s("replyBy", "Gowtham · Author"),
    createdMs: t("createdAt"),
  };
}

const FIELDS = ["name", "category", "message", "reply", "replyBy", "createdAt"];

export default function ToolFeedback({ tool }) {
  const page = `/tools/${tool.category}/${tool.slug}/`;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verdict, setVerdict] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}:runQuery?key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structuredQuery: {
            select: { fields: FIELDS.map((fieldPath) => ({ fieldPath })) },
            from: [{ collectionId: "community" }],
            where: {
              compositeFilter: {
                op: "AND",
                filters: [
                  { fieldFilter: { field: { fieldPath: "site" }, op: "EQUAL", value: { stringValue: SITE_KEY } } },
                  { fieldFilter: { field: { fieldPath: "page" }, op: "EQUAL", value: { stringValue: page } } },
                  { fieldFilter: { field: { fieldPath: "hidden" }, op: "EQUAL", value: { booleanValue: false } } },
                ],
              },
            },
            limit: 60,
          },
        }),
      });
      const rows = res.ok ? await res.json() : [];
      const list = (Array.isArray(rows) ? rows : []).map((r) => (r.document ? parse(r.document) : null)).filter(Boolean);
      list.sort((a, b) => b.createdMs - a.createdMs);
      setItems(list);
    } catch {
      /* keep the form usable even if the list cannot load */
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
    try {
      setName(localStorage.getItem("cl_comm_name") || "");
    } catch {
      /* ignore */
    }
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!verdict) {
      setNote({ kind: "err", text: "Pick Works or Not working first." });
      return;
    }
    try {
      if (Date.now() - Number(localStorage.getItem("cl_comm_last") || 0) < 8_000) {
        setNote({ kind: "err", text: "Please wait a few seconds before posting again." });
        return;
      }
    } catch {
      /* ignore */
    }
    const works = verdict === "works";
    const text = message.trim() || (works ? "Works fine for me." : "Not working for me.");
    const cleanName = name.trim().slice(0, 50) || "Visitor";
    const id = genId();
    setBusy(true);
    setNote(null);
    try {
      const ownerHash = await makeOwnerHash(id);
      if (!ownerHash) throw new Error("Your browser blocked posting.");
      const res = await fetch(`${BASE_URL}:commit?key=${API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          writes: [
            {
              update: {
                name: `projects/${PROJECT}/databases/(default)/documents/community/${id}`,
                fields: {
                  site: { stringValue: SITE_KEY },
                  name: { stringValue: cleanName },
                  category: { stringValue: works ? "feedback" : "bug" },
                  topic: { stringValue: tool.name.slice(0, 60) },
                  message: { stringValue: text.slice(0, 1500) },
                  images: { arrayValue: {} },
                  page: { stringValue: page },
                  vid: { stringValue: getVid() },
                  ownerHash: { stringValue: ownerHash },
                  rev: { integerValue: "0" },
                  votes: { integerValue: "0" },
                  replyCount: { integerValue: "0" },
                  hidden: { booleanValue: false },
                  pinned: { booleanValue: false },
                  status: { stringValue: "open" },
                },
              },
              currentDocument: { exists: false },
              updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
            },
          ],
        }),
      });
      if (!res.ok) throw new Error(`Could not post (${res.status}).`);
      try {
        localStorage.setItem("cl_comm_name", cleanName);
        localStorage.setItem("cl_comm_last", String(Date.now()));
        const mine = JSON.parse(localStorage.getItem(`cl_comm_mine_${SITE_KEY}`) || "[]");
        localStorage.setItem(`cl_comm_mine_${SITE_KEY}`, JSON.stringify([id, ...mine].slice(0, 50)));
      } catch {
        /* ignore */
      }
      setItems((list) => [{ id, name: cleanName, category: works ? "feedback" : "bug", message: text, reply: "", createdMs: Date.now() }, ...list]);
      setMessage("");
      setVerdict("");
      setNote({ kind: "ok", text: works ? "Thanks! Glad it works." : "Thanks for reporting. Gowtham will check and fix it." });
    } catch (err) {
      setNote({ kind: "err", text: err instanceof Error ? err.message : "Could not post." });
    } finally {
      setBusy(false);
    }
  };

  const worksCount = items.filter((i) => i.category !== "bug").length;
  const brokenCount = items.filter((i) => i.category === "bug").length;

  return (
    <section className="tk-feedback" aria-labelledby="tk-feedback-title">
      <div className="tk-feedback-head">
        <div>
          <h2 id="tk-feedback-title">
            <MessageSquare size={18} aria-hidden="true" /> Did {tool.name} work for you?
          </h2>
          <p>Tell us if it worked or not. Problems go straight to the developer and get fixed.</p>
        </div>
        {items.length > 0 && (
          <div className="tk-feedback-tally">
            <span className="is-ok"><CheckCircle2 size={15} aria-hidden="true" /> {worksCount} works</span>
            <span className="is-bad"><XCircle size={15} aria-hidden="true" /> {brokenCount} not working</span>
          </div>
        )}
      </div>

      <form className="tk-feedback-form" onSubmit={submit}>
        <div className="tk-feedback-verdict" role="radiogroup" aria-label="Did it work?">
          <button type="button" role="radio" aria-checked={verdict === "works"} className={`is-ok${verdict === "works" ? " is-on" : ""}`} onClick={() => setVerdict("works")}>
            <CheckCircle2 size={17} aria-hidden="true" /> Works
          </button>
          <button type="button" role="radio" aria-checked={verdict === "broken"} className={`is-bad${verdict === "broken" ? " is-on" : ""}`} onClick={() => setVerdict("broken")}>
            <XCircle size={17} aria-hidden="true" /> Not working
          </button>
        </div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={1500}
          rows={3}
          placeholder={verdict === "broken" ? "What went wrong? Which file, browser or phone?" : "Add a comment (optional)"}
        />
        <div className="tk-feedback-row">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} placeholder="Your name (optional)" aria-label="Your name" />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Send size={15} aria-hidden="true" /> {busy ? "Posting…" : "Post"}
          </button>
        </div>
        {note && <p className={`tk-feedback-note is-${note.kind}`}>{note.text}</p>}
      </form>

      <ul className="tk-feedback-list">
        {loading && <li className="tk-feedback-empty">Loading comments…</li>}
        {!loading && items.length === 0 && <li className="tk-feedback-empty">No comments yet. Be the first to say if it works.</li>}
        {items.slice(0, 20).map((c) => (
          <li key={c.id}>
            <div className="tk-feedback-meta">
              <span className={`tk-feedback-badge ${c.category === "bug" ? "is-bad" : "is-ok"}`}>
                {c.category === "bug" ? "Not working" : "Works"}
              </span>
              <strong>{c.name}</strong>
              <span>{relTime(c.createdMs)}</span>
            </div>
            <p>{c.message}</p>
            {c.reply && (
              <div className="tk-feedback-reply">
                <strong>{c.replyBy}</strong>
                <p>{c.reply}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
