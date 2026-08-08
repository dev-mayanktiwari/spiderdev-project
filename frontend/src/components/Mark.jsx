/** Many threads converging on one node — the shape of a redirect. */
export default function Mark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M12 8 1 2M12 8 1 8M12 8 1 14"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="8" r="2.5" fill="currentColor" />
    </svg>
  );
}
