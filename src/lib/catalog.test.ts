import { describe, expect, it } from "vitest";
import { buildFacets, emptySelection, filterArticles, publicationCount } from "./catalog";
import type { Article } from "@/data/articles";

const records: Article[] = [
  { id: "a", authors: ["А.А."], title: "Залог", year: 2011, issue: "3", journal: "Журнал",
    topics: ["вещное право", "Вещное право"], url: null, section: null, source_url: null, created_at: "" },
  { id: "b", authors: ["Б.Б."], title: "Ипотека", year: 2020, issue: "2", journal: "Вестник",
    topics: ["Вещное право"], url: null, section: null, source_url: null, created_at: "" },
];

describe("Каталог", () => {
  it("считает публикацию один раз при совпадении тем и сохраняет исходные данные", () => {
    const facets = buildFacets(records, emptySelection);
    expect(facets.find(f => f.field === "topics")?.options).toEqual([["Вещное право", 2]]);
    expect(records[0].topics[0]).toBe("вещное право");
  });
  it("учитывает выбранные годы и издания в списке номеров", () => {
    const facets = buildFacets(records, { ...emptySelection, year: ["2020"] });
    expect(facets.find(f => f.field === "issue")?.options).toEqual([["2", 1]]);
  });
  it("совмещает поиск и фильтры, сохраняя порядок источника", () => {
    const selection = { ...emptySelection, topics: ["Вещное право"], year: ["2011", "2020"] };
    expect(filterArticles(records, selection, " ЖУРНАЛ ", "default")).toEqual([records[0]]);
    expect(filterArticles(records, selection, "б.б.", "default")).toEqual([records[1]]);
    expect(filterArticles(records, selection, "", "newest")).toEqual([records[1], records[0]]);
    expect(records[0].id).toBe("a");
  });
  it("склоняет счётчик", () => {
    expect([11, 21, 22].map(publicationCount)).toEqual(["11 публикаций", "21 публикация", "22 публикации"]);
  });
});
