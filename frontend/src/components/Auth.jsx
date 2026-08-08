import { useState } from "react";
import { api } from "../api.js";
import Mark from "./Mark.jsx";

export default function Auth({ onAuthed }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const registering = mode === "register";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { token } = registering
        ? await api.register(email, password)
        : await api.login(email, password);
      onAuthed(token, email);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="gate">
      <div className="gate-card">
        <div className="mark">
          <Mark />
          <span>spiderdev</span>
          <span className="slash">/</span>
        </div>

        <h1>{registering ? "Make an account." : "Welcome back."}</h1>
        <p>
          {registering
            ? "Your links stay tied to this account — nobody else can list or delete them."
            : "Sign in to reach the links you've already shortened."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={registering ? "new-password" : "current-password"}
              required
            />
          </label>

          <button className="submit" type="submit" disabled={busy}>
            {busy
              ? "Working…"
              : registering
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        {error && (
          <p className="note error" role="alert">
            {error}
          </p>
        )}

        <p className="swap">
          {registering ? "Already have an account? " : "No account yet? "}
          <button
            type="button"
            onClick={() => {
              setMode(registering ? "login" : "register");
              setError("");
            }}
          >
            {registering ? "Sign in" : "Create one"}
          </button>
        </p>
      </div>
    </div>
  );
}
