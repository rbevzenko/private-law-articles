import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import Admin from "./Admin";

const { article, upsert } = vi.hoisted(() => ({
  article: { title: "Залог доли", authors: ["Автор"], created_at: "2027-01-01", journal: "Журнал", year: 2026, topics: ["гражданское право"] },
  upsert: vi.fn(() => ({ select: async () => ({ data: [{ id: "1" }], error: null }) })),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: {}, loading: false }) }));
vi.mock("@/hooks/useArticles", () => ({
  useArticles: () => ({ data: [
    { ...article, id: "1", topics: ["Вещное право"] },
    { ...article, id: "2", title: "К вопросу о", topics: [] },
    { ...article, id: "3", title: "Хроника", topics: ["Общие обзоры, хроника и библиография"] },
  ] }),
  useArticleTopics: () => ({}), useArticleJournals: () => ({}),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ upsert }),
    rpc: async () => ({ data: null, error: null }),
    functions: { invoke: async () => ({ data: { success: true, preview: true, articles: [article] } }) },
  },
}));

function show() {
  const client = new QueryClient();
  return render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><QueryClientProvider client={client}><Admin /></QueryClientProvider></MemoryRouter>);
}
afterEach(() => { cleanup(); vi.clearAllMocks(); });
async function expectAutomaticTopics() {
  await waitFor(() => expect(upsert).toHaveBeenCalledWith(
    [expect.objectContaining({ title: article.title, topics: [] })],
    { onConflict: "title,journal,year,issue", ignoreDuplicates: true },
  ));
}

it("requests indexing instead of copying JSON tags", async () => {
  const { container } = show();
  const file = { name: "test.json", text: async () => JSON.stringify([article]) };
  fireEvent.change(container.querySelector("#json-upload")!, { target: { files: [file] } });
  await expectAutomaticTopics();
});
it("requests indexing for confirmed journal imports only", async () => {
  show();
  fireEvent.click(screen.getAllByRole("button", { name: "Сканировать" })[0]);
  const confirm = await screen.findByRole("button", { name: /Добавить в\s+базу/ });
  expect(upsert).not.toHaveBeenCalled();
  fireEvent.click(confirm);
  await expectAutomaticTopics();
});
it("keeps the reserve and untagged review lists separate", async () => {
  show();
  const filter = await screen.findByLabelText("Проверка тем");
  fireEvent.change(filter, { target: { value: "empty" } });
  expect(screen.getByText(/К\s+вопросу\s+о/)).toBeInTheDocument();
  expect(screen.queryByText("Хроника")).toBeNull();
  fireEvent.change(filter, { target: { value: "reserve" } });
  expect(screen.getByText("Хроника")).toBeInTheDocument();
  expect(screen.queryByText(/К\s+вопросу\s+о/)).toBeNull();
});
