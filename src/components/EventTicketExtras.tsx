import { ArrowUpRight } from "lucide-react";

/** Google Maps block for the ticket page. `known` is false while only the city is announced. */
export function EventLocation({
  query,
  title,
  address,
  known,
  english,
}: {
  query: string;
  title: string;
  address?: string;
  known: boolean;
  english?: boolean;
}) {
  const q = encodeURIComponent(query);
  return (
    <section className="ep-place">
      <div>
        <h2>{english ? "Getting there" : "Nerede?"}</h2>
        <p className="ep-place-name">{title}</p>
        <p>
          {known
            ? address
            : english
              ? "The venue will be announced soon."
              : "Mekan açıklandığında adres ve konum burada olacak."}
        </p>
        {known && (
          <a
            className="ui-link"
            href={`https://www.google.com/maps/search/?api=1&query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {english ? "Open in Google Maps" : "Google Maps'te aç"}{" "}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <iframe
        title={`${title} · Google Maps`}
        src={`https://maps.google.com/maps?q=${q}&z=${known ? 16 : 11}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </section>
  );
}
