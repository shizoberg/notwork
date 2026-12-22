import type { MemberCountry } from "@/lib/member-country";

export function CountryTag({
  country,
  german = false,
  flagOnly = false,
}: {
  country?: MemberCountry;
  german?: boolean;
  flagOnly?: boolean;
}) {
  if (!country || (flagOnly && country === "TR" && !german)) return null;
  const label =
    country === "DE" ? (german ? "Deutschland" : "Almanya") : german ? "Türkei" : "Türkiye";
  return (
    <span className="member-country-tag" title={label}>
      <span aria-hidden="true">{country === "DE" ? "🇩🇪" : "🇹🇷"}</span>
      <span className="sr-only">{label}</span>
      {!flagOnly && country}
    </span>
  );
}
