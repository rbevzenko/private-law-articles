import { describe, expect, it } from "vitest";
import { typeset, searchKey } from "./typography";

describe("Типографика каталога", () => {
  it("связывает предлоги со следующим словом в начале строки, после кавычек и скобок", () => {
    expect(typeset("В суде («Об ипотеке») и в РФ")).toBe("В\u00a0суде («Об\u00a0ипотеке») и\u00a0в\u00a0РФ");
    expect(typeset("из-за спора по делу № 45")).toBe("из-за\u00a0спора по\u00a0делу №\u00a045");
  });
  it("заменяет длинные тире, сохраняя дефисы, диапазоны и переносы строк", () => {
    expect(typeset("Акт — закон — 2020–2023\nКупля-продажа")).toBe("Акт\u00a0– закон\u00a0– 2020–2023\nКупля-продажа");
    expect(typeset("право слово для\nсуда")).toBe("право слово для\nсуда");
  });
  it("не меняет уже оформленный текст и сохраняет поиск по исходнику", () => {
    const source = "О защите прав — в суде";
    expect(typeset(typeset(source))).toBe(typeset(source));
    expect(searchKey(typeset(source))).toBe(searchKey(source));
    expect(searchKey("О ЗАЩИТЕ ПРАВ – В СУДЕ")).toBe(searchKey(source));
  });
});
