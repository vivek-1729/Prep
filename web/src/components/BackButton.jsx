export function BackButton({ onClick, label = '← Back' }) {
  return (
    <button type="button" className="btn btn-ghost" style={{ marginBottom: 24 }} onClick={onClick}>
      {label}
    </button>
  );
}
