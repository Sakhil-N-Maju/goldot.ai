import { MARK_PATH } from "@/lib/mark";

/** `solo` draws the dot in the same colour as the mark, for use on amber. */
export function Mark({ className, solo }: { className?: string; solo?: boolean }) {
  return (
    <svg className={className} viewBox="511 357 910.2 1218" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={MARK_PATH} />
      <circle cx="1319.7" cy="855" r="101.5" fill={solo ? "currentColor" : "#FEBD14"} className="transition-[fill] duration-300" />
    </svg>
  );
}
