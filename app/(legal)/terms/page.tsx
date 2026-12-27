import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Terms of use</h1>
      <p className="text-muted-foreground">Our terms of use will be published here soon.</p>
    </>
  );
}
