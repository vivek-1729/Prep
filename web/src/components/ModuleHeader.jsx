export function ModuleHeader({ tag, title, subtitle, display }) {
  return (
    <>
      {tag && <div className="module-tag">{tag}</div>}
      {display ? (
        <h1 className="module-display">{title}</h1>
      ) : (
        <h1 className="module-title">{title}</h1>
      )}
      {subtitle && <p className="module-subtitle">{subtitle}</p>}
    </>
  );
}
