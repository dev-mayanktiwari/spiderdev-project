import { useCallback, useEffect, useState } from "react";
import { api, clearToken, getToken, setToken } from "./api.js";
import Auth from "./components/Auth.jsx";
import Composer from "./components/Composer.jsx";
import LinkList from "./components/LinkList.jsx";
import Mark from "./components/Mark.jsx";

const EMAIL_KEY = "spiderdev.email";

export default function App() {
  const [token, setTokenState] = useState(getToken);
  const [email, setEmail] = useState(() => localStorage.getItem(EMAIL_KEY) ?? "");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [freshSlug, setFreshSlug] = useState(null);

  const signOut = useCallback(() => {
    clearToken();
    localStorage.removeItem(EMAIL_KEY);
    setTokenState(null);
    setEmail("");
    setLinks([]);
  }, []);

  const refresh = useCallback(async () => {
    setError("");
    try {
      setLinks(await api.listLinks());
    } catch (err) {
      // an expired or bad token means the session is over, not a page error
      if (err.status === 401) signOut();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [signOut]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    refresh();
  }, [token, refresh]);

  function handleAuthed(newToken, newEmail) {
    setToken(newToken);
    localStorage.setItem(EMAIL_KEY, newEmail);
    setTokenState(newToken);
    setEmail(newEmail);
  }

  // POST returns the slug but no document id, so the list is re-read to get one
  async function createLink(longUrl) {
    const created = await api.createLink(longUrl);
    setFreshSlug(created.slug);
    await refresh();
  }

  async function deleteLink(link) {
    const previous = links;
    setLinks((current) => current.filter((l) => l._id !== link._id));
    try {
      await api.deleteLink(link._id);
    } catch (err) {
      setLinks(previous); // put it back, the server still has it
      setError(err.message);
    }
  }

  if (!token) return <Auth onAuthed={handleAuthed} />;

  return (
    <div className="shell">
      <header className="topbar">
        <div className="mark">
          <Mark />
          <span>spiderdev</span>
          <span className="slash">/</span>
        </div>
        <div className="who">
          <span>{email}</span>
          <button className="ghost" type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <section className="hero">
        <h1>
          Long links, <em>reeled in.</em>
        </h1>
        <Composer onCreate={createLink} />
        {error && (
          <p className="note error" role="alert">
            {error}
          </p>
        )}
      </section>

      <LinkList
        links={links}
        loading={loading}
        freshSlug={freshSlug}
        onDelete={deleteLink}
      />
    </div>
  );
}
