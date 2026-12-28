import type { ReactNode } from "react";
import { appConfig } from "@/config/app";

export type LegalSection = { title: string; content: ReactNode };

export function LegalDocument({ title, intro, sections }: { title: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">Last updated: {appConfig.legalUpdatedAt}</p>
        <div className="leading-relaxed">{intro}</div>
      </header>
      {sections.map((section, index) => (
        <section key={section.title} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">
            {index + 1}. {section.title}
          </h2>
          <div className="flex flex-col gap-3 leading-relaxed [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
            {section.content}
          </div>
        </section>
      ))}
    </article>
  );
}
