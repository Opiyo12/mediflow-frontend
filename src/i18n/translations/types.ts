/**
 * The French version of an English text file: the same keys, each with a string.
 * TypeScript reports an error if a key is missing, so no text is left untranslated.
 */
export type Translations<TEnglish> = Record<keyof TEnglish, string>;
