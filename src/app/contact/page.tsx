import type { Metadata } from "next";
import { Contact } from "@/components/contact";

export const metadata: Metadata = { title: "Contact", description: "Tell GOLDOT.AI what you need. One line is enough to start." };

export default function ContactPage() {
  return <Contact />;
}
