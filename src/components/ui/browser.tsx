// Based on Magic UI "Safari" (magicui.design), MIT licence. Redrawn in HTML so the page inside can scroll.
export function Browser({ url, children, className = "" }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`browser ${className}`}>
      <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>{url}</span></div>
      <div className="browser-page">{children}</div>
    </div>
  );
}
