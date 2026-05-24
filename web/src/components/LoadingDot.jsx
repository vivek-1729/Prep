export function LoadingDot({ label }) {
  return (
    <span className="loading-inline">
      <span className="loading-dot" />
      {label && <span>{label}</span>}
    </span>
  );
}
