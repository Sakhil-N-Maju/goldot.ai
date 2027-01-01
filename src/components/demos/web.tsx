import { pic } from "@/lib/asset";
import { Browser } from "@/components/ui/browser";

/** The page inside the window scrolls with yours. services.tsx drives `[data-page]`. */
export function WebDemo() {
  return (
    <Browser url="nila.example" className="demo-web">
      <img data-page src={pic("shop")} srcSet={`${pic("shop", 800)} 800w, ${pic("shop")} 1500w`} sizes="(min-width: 900px) 58vw, 92vw" width={1500} height={3379} alt="A sample online shop for a pottery studio." loading="lazy" decoding="async" />
    </Browser>
  );
}
