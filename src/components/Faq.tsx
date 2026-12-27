import { Plus } from "lucide-react";
import { RevealText } from "@/components/HomeMotion";
import { faqStructuredData, serializeStructuredData } from "@/lib/structured-data";

export type FaqItem = { q: string; a: string };

export function Faq({ items, title = "aklında ne var?" }: { items: FaqItem[]; title?: string }) {
  return (
    <section className="fq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeStructuredData(faqStructuredData(items)) }}
      />
      <div className="ev-in">
        <h2>
          <RevealText text={title} effect="rise" />
        </h2>
        <div>
          {items.map((item) => (
            <details key={item.q} name="faq">
              <summary>
                {item.q}
                <Plus size={24} aria-hidden="true" />
              </summary>
              <div>
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
