import { useEffect, useRef, useState } from "react";
import { shortUrlFor } from "../api.js";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

function ago(iso) {
  const seconds = (Date.now() - new Date(iso)) / 1000;
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return rtf.format(-Math.floor(seconds / size), unit);
  }
  return "just now";
}

function LinkRow({ link, fresh, onDelete }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const shortUrl = shortUrlFor(link.slug);

  async function copy() {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — the link is on screen to copy by hand */
    }
  }

  return (
    <li className={`link-row${fresh ? " fresh" : ""}`}>
      <a className="link-slug" href={shortUrl} target="_blank" rel="noreferrer">
        /{link.slug}
      </a>
      <div className="link-long" title={link.longUrl}>
        {link.longUrl}
      </div>
      <div className="link-meta">{ago(link.createdAt)}</div>
      <div className="link-actions">
        <button
          className={`ghost${copied ? " copied" : ""}`}
          onClick={copy}
          type="button"
        >
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          className="ghost danger"
          onClick={() => onDelete(link)}
          type="button"
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default function LinkList({ links, loading, freshSlug, onDelete }) {
  return (
    <section className="links">
      <div className="links-head">
        <h2 className="eyebrow">Your links</h2>
        <span className="count">
          {loading ? "loading…" : `${links.length} total`}
        </span>
      </div>

      {!loading && links.length === 0 ? (
        <div className="empty">
          <p>
            Nothing here yet. Paste a URL above and it comes back as seven
            characters you can put anywhere.
          </p>
        </div>
      ) : (
        <ul className="link-list">
          {links.map((link) => (
            <LinkRow
              key={link._id}
              link={link}
              fresh={link.slug === freshSlug}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
