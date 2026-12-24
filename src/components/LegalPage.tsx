import { Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";

const pages = [
  ["/kvkk", "KVKK"],
  ["/acik-riza", "Açık rıza"],
  ["/cerez-politikasi", "Çerezler"],
] as const;

/** Shared layout of the privacy, consent and cookie pages. */
export function LegalPage({
  page,
  title,
  lead,
  updated,
  short,
  sections,
  children,
}: {
  page: (typeof pages)[number][0];
  title: string;
  lead: string;
  updated: string;
  /** The three things most people come to check. */
  short: string[];
  sections: { id?: string; title: string; content: ReactNode }[];
  /** Buttons at the end. */
  children: ReactNode;
}) {
  // A link such as /kvkk#kulis opens that part.
  useEffect(() => {
    const openLinked = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!(target instanceof HTMLDetailsElement)) return;
      target.open = true;
      target.scrollIntoView();
    };
    openLinked();
    window.addEventListener("hashchange", openLinked);
    return () => window.removeEventListener("hashchange", openLinked);
  }, []);
  return (
    <div className="lg">
      <SiteNav />
      <main>
        <header className="lg-top">
          <div className="lg-in">
            <nav className="lg-tabs" aria-label="Gizlilik sayfaları">
              {pages.map(([to, label]) => (
                <Link key={to} to={to} aria-current={to === page ? "page" : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
            <h1>{title}</h1>
            <p>{lead}</p>
            <p className="lg-date">Son güncelleme: {updated}</p>
          </div>
        </header>
        <section className="lg-short" aria-label="Kısaca">
          <ul className="lg-in">
            {short.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
        <div className="lg-body lg-in">
          {sections.map(({ id, title: name, content }, index) => (
            <details key={name} id={id} open={index === 0}>
              <summary>
                <h2>{name}</h2>
              </summary>
              <div className="lg-text">{content}</div>
            </details>
          ))}
          <div className="lg-actions">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
