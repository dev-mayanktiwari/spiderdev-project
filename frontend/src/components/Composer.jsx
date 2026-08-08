import { useEffect, useRef, useState } from "react";

// a URL this long fills the whole track; past it the bar just stays full
const FULL_SCALE = 120;
const SLUG_LENGTH = 7;

export default function Composer({ onCreate }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reeling, setReeling] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const length = value.trim().length;
  const fill = Math.min(length / FULL_SCALE, 1) * 100;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!length || busy) return;

    setError("");
    setBusy(true);
    try {
      await onCreate(value.trim());
      setReeling(true);
      setValue("");
      timer.current = setTimeout(() => setReeling(false), 700);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="composer-row">
        <input
          type="url"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          placeholder="https://…"
          aria-label="Long URL"
          spellCheck="false"
          autoComplete="off"
        />
        <button type="submit" disabled={busy || !length}>
          {busy ? "Reeling in…" : "Shorten"}
        </button>
      </div>

      <div className={`meter${reeling ? " reeling" : ""}`} aria-hidden="true">
        <div className="meter-track">
          <div className="meter-long" style={{ width: `${fill}%` }} />
          <div className="meter-short" />
        </div>
        <div className="meter-figure">
          {length ? (
            <>
              {length} chars <b>→ {SLUG_LENGTH}</b>
            </>
          ) : (
            "paste a link to measure it"
          )}
        </div>
      </div>

      {error && (
        <p className="note error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
