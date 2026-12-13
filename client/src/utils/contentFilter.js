import { Filter } from "bad-words";

const englishFilter = new Filter();

export const containsBlockedLanguage = (value = "") => {
  const normalizedText = String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalizedText ? englishFilter.isProfane(normalizedText) : false;
};

export const validateIdeaContent = ({ title, description, author }) => {
  return [title, description, author].some((field) =>
    containsBlockedLanguage(field),
  );
};
