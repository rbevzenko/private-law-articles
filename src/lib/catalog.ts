import { searchKey } from "@/lib/typography";
import type { Article } from "@/data/articles";

export const labels = {
  journal: "Издания",
  year: "Годы",
  issue: "Номера",
  authors: "Авторы",
  topics: "Темы",
};

export type Field = keyof typeof labels;
export type Selection = Record<Field, string[]>;
export const fields = Object.keys(labels) as Field[];
export const emptySelection: Selection = { topics: [], year: [], journal: [], authors: [], issue: [] };
export type Sort = "default" | "newest" | "oldest" | "title" | "author";

// Only group variants of the initial letter in the UI. Keep the original article for editing.
export const topicLabel = (topic: string) => topic.charAt(0).toUpperCase() + topic.slice(1);

function matchesEdition(a: Article, { year, journal }: Selection) {
  return (!year.length || year.includes(String(a.year))) && (!journal.length || journal.includes(a.journal));
}

export function buildFacets(articles: Article[], selection: Selection) {
  const counts = {
    topics: new Map<string, number>(), year: new Map<string, number>(),
    journal: new Map<string, number>(), authors: new Map<string, number>(), issue: new Map<string, number>(),
  };
  function add(field: Field, value: string) {
    if (value) counts[field].set(value, (counts[field].get(value) ?? 0) + 1);
  }
  for (const a of articles) {
    for (const topic of new Set(a.topics.map(topicLabel))) add("topics", topic);
    for (const author of new Set(a.authors)) if (author !== "Автор не указан") add("authors", author);
    add("journal", a.journal);
    add("year", String(a.year));
    if (a.issue && matchesEdition(a, selection)) add("issue", a.issue);
  }
  return fields.map(field => ({
    field,
    options: Array.from(counts[field]).sort(([a, n], [b, m]) => {
      if (field === "year") return Number(b) - Number(a);
      if (field === "issue") return a.localeCompare(b, "ru", { numeric: true });
      return m - n || a.localeCompare(b, "ru");
    }),
  }));
}

export function filterArticles(articles: Article[], s: Selection, search: string, sort: Sort) {
  const term = searchKey(search);
  const result = articles.filter(a =>
    matchesEdition(a, s) &&
    (!s.issue.length || (a.issue && s.issue.includes(a.issue))) &&
    (!s.topics.length || a.topics.some(t => s.topics.includes(topicLabel(t)))) &&
    (!s.authors.length || a.authors.some(name => s.authors.includes(name))) &&
    (!term || [a.title, a.journal, ...a.authors].some(v => searchKey(v).includes(term)))
  );
  switch (sort) {
    case "newest": return result.sort((a, b) => b.year - a.year);
    case "oldest": return result.sort((a, b) => a.year - b.year);
    case "title": return result.sort((a, b) => a.title.localeCompare(b.title, "ru"));
    case "author": return result.sort((a, b) => (a.authors[0] || "").localeCompare(b.authors[0] || "", "ru"));
    default: return result;
  }
}

export function publicationCount(count: number) {
  const form = new Intl.PluralRules("ru").select(count);
  return count.toLocaleString("ru") + " " + (form === "one" ? "публикация" : form === "few" ? "публикации" : "публикаций");
}
