import { cityEmoji } from "@/lib/city-emoji";

export function CityFilter({
  cities,
  city,
  onCity,
  label,
  all,
}: {
  cities: string[];
  city: string | null;
  onCity: (city: string | null) => void;
  label: string;
  all: string;
}) {
  return (
    <div className="cf" role="group" aria-label={label}>
      {[null, ...cities].map((name) => (
        <button
          key={name ?? "all"}
          type="button"
          aria-pressed={city === name}
          onClick={() => onCity(name)}
        >
          <span className="emoji" aria-hidden="true">
            {cityEmoji(name)}
          </span>
          {name ?? all}
        </button>
      ))}
    </div>
  );
}
