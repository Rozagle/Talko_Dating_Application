import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

countries.registerLocale(en);

export const COUNTRIES = Object.entries(
  countries.getNames("en", { select: "official" })
).map(([code, name]) => ({
  code,
  name,
}));

export const COUNTRY_CODE_MAP = COUNTRIES.reduce((map, country) => {
  map[country.code] = country.name;
  return map;
}, {});