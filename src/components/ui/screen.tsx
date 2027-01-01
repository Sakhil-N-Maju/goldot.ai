import { pic } from "@/lib/asset";
import { Browser } from "./browser";

/** A real page in a browser window. */
export function Screen({ img, url, alt, sizes = "100vw", className = "", eager }: { img: string; url: string; alt: string; sizes?: string; className?: string; eager?: boolean }) {
  return (
    <Browser url={url} className={`screen ${className}`}>
      <img src={pic(img)} srcSet={`${pic(img, 800)} 800w, ${pic(img)} 1373w`} sizes={sizes} width={1373} height={858} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
    </Browser>
  );
}
