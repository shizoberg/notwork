import type { ReactNode } from "react";

export type EventNightPart = { title: string; text: ReactNode };

/** What happens on the night, in the order guests live it. */
export function EventNight({ parts }: { parts: EventNightPart[] }) {
  return (
    <section className="ep-night">
      <div className="ev-in">
        <h2>o akşam ne olacak?</h2>
        <ul>
          {parts.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
