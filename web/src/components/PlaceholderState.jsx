export function PlaceholderState({ title, message, hint }) {
  return (
    <div className="placeholder-state">
      <h3>{title}</h3>
      <p>{message}</p>
      {hint && <p style={{ marginTop: 12, fontSize: 12 }}>{hint}</p>}
    </div>
  );
}
