// Magic UI "Interactive Hover Button" (magicui.design), MIT licence. Made into a link, in our colours.
import Link from "next/link";
import { cn } from "@/lib/utils";

export function HoverButton({ children, className, tone = "ink", ...props }: React.ComponentProps<typeof Link> & { tone?: "ink" | "gold" }) {
  return (
    <Link className={cn("group relative inline-flex min-h-14 items-center overflow-hidden rounded-full px-7 font-semibold tracking-[-0.015em]", tone === "gold" ? "bg-amber text-ink" : "bg-ink text-paper", className)} {...props}>
      <span className="flex items-center gap-3">
        <span className={cn("h-2 w-2 rounded-full transition-transform duration-500 group-hover:scale-[140] motion-reduce:transition-none", tone === "gold" ? "bg-ink" : "bg-amber")} />
        <span className="transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0 motion-reduce:transition-none">{children}</span>
      </span>
      <span aria-hidden="true" className={cn("absolute inset-0 flex translate-x-12 items-center justify-center gap-2.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none", tone === "gold" ? "text-paper" : "text-ink")}>
        {children}
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 10h13M11 4.5 16.5 10 11 15.5" /></svg>
      </span>
    </Link>
  );
}
