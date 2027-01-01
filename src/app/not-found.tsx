import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap page-top mid lost">
      <h1 className="d1">This page isn&rsquo;t here</h1>
      <p className="lead">The address may have changed, or there was a typo in it.</p>
      <Link className="btn" href="/">Go to the home page</Link>
    </section>
  );
}
