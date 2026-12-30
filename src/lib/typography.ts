// Apply only to displayed text and copied citations, never to stored records or filter keys.
const attachedWords = new Set([
  "без", "безо", "близ", "в", "во", "вдоль", "вместо", "вне", "внутри", "возле", "вокруг",
  "вопреки", "вплоть", "вслед", "ввиду", "вследствие", "для", "до", "за", "из", "изо",
  "из-за", "из-под", "к", "ко", "кроме", "меж", "между", "мимо", "на", "над", "надо",
  "насчёт", "насчет", "о", "об", "обо", "около", "от", "ото", "перед", "передо", "по",
  "под", "подо", "после", "при", "про", "против", "ради", "с", "со", "среди", "сквозь",
  "у", "через", "чрез", "согласно", "путём", "путем", "помимо", "свыше", "сверх",
  "относительно", "включая", "исключая", "благодаря", "посредством", "навстречу",
  "а", "и", "но", "или", "не", "ни", "№", "§",
]);

export function typeset(text: string): string {
  return text.replace(/—/g, "–").replace(/[ \t]+–(?=\s)/g, "\u00a0–")
    .replace(/([\p{L}\p{N}_‑-]+|№|§)[ \t]+(?=\S)/gu, (match, word: string) =>
      attachedWords.has(word.toLowerCase().replace(/‑/g, "-")) ? word + "\u00a0" : match
    );
}

// Text pasted from the catalog should also match the source spelling.
export function searchKey(text: string): string {
  return text.toLowerCase().replace(/—/g, "–").replace(/\s+/g, " ").trim();
}
