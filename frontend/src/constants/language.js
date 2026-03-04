import ISO6391 from "iso-639-1";

export const LANGUAGES = ISO6391.getAllCodes().map(code => ({
  code,
  name: ISO6391.getName(code)
}));

export const LANGUAGE_CODE_MAP = LANGUAGES.reduce((map, language) => {
  map[language.code] = language.name;
  return map;
}, {});