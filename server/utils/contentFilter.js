import { Filter } from "bad-words";

const englishFilter = new Filter();

export const normalizeText = (value = "") => {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
};

export const containsBlockedLanguage = (value = "") => {
  const normalizedText = normalizeText(value);

  if (!normalizedText) {
    return false;
  }

  return englishFilter.isProfane(normalizedText);
};

export const validateIdeaContent = ({ title, description, author }) => {
  return [title, description, author].some((field) =>
    containsBlockedLanguage(field),
  );
};
