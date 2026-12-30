import { typeset } from "@/lib/typography";
import { useMemo, useState, useEffect } from "react";
import { Settings, Library, Bookmark, LogIn, LogOut, History, ArrowUpRight, ArrowDownWideNarrow, ChevronDown, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useArticles, useLastImports } from "@/hooks/useArticles";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { articles as staticArticles } from "@/data/articles";
import SearchBar from "@/components/SearchBar";
import FilterPanel from "@/components/FilterPanel";
import ArticleCard from "@/components/ArticleCard";
import SkeletonCard from "@/components/SkeletonCard";
import BibliographyListDialog from "@/components/BibliographyListDialog";
import type { Article } from "@/data/articles";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { buildFacets, emptySelection, fields, filterArticles, publicationCount, type Field, type Sort } from "@/lib/catalog";
import "./catalog.css";

const FAVORITES = "private-law:favorites";
const BOOSTY_URL = "https://boosty.to/rbevzenko";

function LecturesLink({ className }: { className: string }) {
  return (
    <a className={`catalog-brand items-center gap-1.5 text-foreground ${className}`}
      href={BOOSTY_URL} target="_blank" rel="noopener noreferrer">
      <span className="whitespace-normal">Лекции и&nbsp;книги Романа Бевзенко</span>
      <ArrowUpRight size={16} className="shrink-0" />
    </a>
  );
}

function readFavorites(): Set<string> {
  try {
    const ids = JSON.parse(localStorage.getItem(FAVORITES) ?? "[]");
    return new Set(Array.isArray(ids) ? ids.filter(id => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

const PAGE_SIZE = 50;

const Index = () => {
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState(emptySelection);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<Sort>("default");
  const [favorites, setFavorites] = useState(readFavorites);
  const [savedOnly, setSavedOnly] = useState(false);
  const [storageError, setStorageError] = useState(false);

  function toggleFavorite(id: string) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFavorites(next);
    try {
      localStorage.setItem(FAVORITES, JSON.stringify([...next]));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  useEffect(() => {
    const KEY = "_vsid";
    let sid = sessionStorage.getItem(KEY);
    if (!sid) {
      sid = crypto.randomUUID();
      sessionStorage.setItem(KEY, sid);
      supabase.functions.invoke("record-visit", { body: { session_id: sid } });
    }
  }, []);

  const { data: dbArticles, isLoading, isError } = useArticles();
  const { data: lastImports } = useLastImports();
  const { user, signOut } = useAuth();

  const allArticles: Article[] = useMemo(() => {
    const normalizeJournal = (j: string) =>
      j === "Практика разрешения коммерческих споров"
        ? "Практика рассмотрения коммерческих споров"
        : j;

    if (dbArticles && dbArticles.length > 0) {
      return dbArticles.map((a) => ({
        id: a.id,
        title: a.title,
        authors: a.authors,
        journal: normalizeJournal(a.journal),
        year: a.year,
        issue: a.issue ?? null,
        section: a.section ?? null,
        topics: a.topics ?? [],
        url: a.url ?? null,
        source_url: a.source_url ?? null,
        created_at: a.created_at,
      }));
    }

    return staticArticles;
  }, [dbArticles]);

  const isUsingFallback = !dbArticles?.length;
  const loading = isLoading && isUsingFallback;
  const collection = useMemo(() => savedOnly ? allArticles.filter(a => favorites.has(a.id)) : allArticles,
    [allArticles, savedOnly, favorites]);
  const facets = useMemo(() => buildFacets(collection, selection), [collection, selection]);
  const filtered = useMemo(() => filterArticles(collection, selection, search, sort), [collection, selection, search, sort]);

  function toggle(field: Field, value: string) {
    setSelection(previous => {
      const current = previous[field];
      const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return { ...previous, [field]: next, ...((field === "year" || field === "journal") && { issue: [] }) };
    });
    setPage(1);
  }

  function clearFilters() {
    setSelection(emptySelection);
    setPage(1);
  }

  function reset() {
    clearFilters();
    setSearch("");
  }

  function switchView(saved: boolean) {
    setSavedOnly(saved);
    reset();
    window.scrollTo(0, 0);
  }

  const panel = { facets, selection, onToggle: toggle, onClear: clearFilters };
  const hasCriteria = search || fields.some(field => selection[field].length);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedArticles = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="catalog-theme min-h-screen">
      <header className="border-b">
        <div className="catalog-wrap catalog-header">
          <button className="catalog-brand" onClick={() => switchView(false)}>
            Частное право
          </button>
          <nav aria-label="Коллекции">
            <button aria-pressed={!savedOnly} aria-label="Каталог" onClick={() => switchView(false)}>
              <Library size={18} /><span>Каталог</span>
            </button>
            <button aria-pressed={savedOnly} aria-label="Избранное" onClick={() => switchView(true)}>
              <Bookmark size={18} /><span>Избранное</span>
            </button>
          </nav>
          <div className="catalog-tools">
            <LecturesLink className="hidden lg:flex" />
            {!isUsingFallback && !!lastImports?.length && (
              <Dialog>
                <DialogTrigger aria-label="Пополнения каталога" title="Пополнения каталога"><History size={18} /></DialogTrigger>
                <DialogContent aria-describedby={undefined} className="catalog-theme max-h-[85dvh] w-[94%] overflow-y-auto rounded-xl">
                  <DialogTitle>Пополнения каталога</DialogTitle>
                  <div className="divide-y text-sm">
                    {lastImports.map((item) => (
                      <div key={item.date} className="py-1.5 first:pt-0 last:pb-0">
                        <span className="font-medium">{item.date}.</span>{" "}
                        {(n => n % 100 !== 11 && n % 10 === 1 ? "Добавлена" : "Добавлено")(item.count)} {item.count}{" "}
                        {(n => n % 100 >= 11 && n % 100 <= 19 ? "статей" : n % 10 === 1 ? "статья" : n % 10 >= 2 && n % 10 <= 4 ? "статьи" : "статей")(item.count)} из&nbsp;{typeset(item.journals.map((j) => {
                          const iss = item.journalIssues?.[j];
                          return iss && iss.length > 0 ? `${j} №${iss.join(", ")}` : j;
                        }).join(", "))} за&nbsp;{item.yearRange}{" "}
                        {item.yearRange.includes("–") ? "годы" : "год"}
                      </div>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            )}
            {user ? (
              <>
                <Link to="/admin" title="Управление каталогом" aria-label="Управление каталогом"><Settings size={18} /></Link>
                <button onClick={signOut} title="Выйти" aria-label="Выйти"><LogOut size={18} /></button>
              </>
            ) : <Link to="/login" title="Войти" aria-label="Войти"><LogIn size={18} /></Link>}
          </div>
        </div>
        <LecturesLink className="flex min-h-11 justify-center bg-muted px-2 py-2 text-center lg:hidden" />
      </header>

      <main className="catalog-wrap catalog-main">
        <FilterPanel {...panel} />
        <section className="min-w-0">
          <div className="mb-3.5 flex min-h-[42px] items-center justify-between gap-2 lg:mb-[22px]">
            <h1>{savedOnly ? "Избранное" : "Каталог публикаций"}</h1>
            {!loading && <BibliographyListDialog articles={filtered} />}
          </div>
          <div className="flex items-center gap-2.5">
            <SearchBar value={search} onChange={v => { setSearch(v); setPage(1); }} />
            <FilterPanel {...panel} mobile />
          </div>
          {hasCriteria && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {fields.map(field => selection[field].map(value => (
                <button className="catalog-tag" key={field + value} onClick={() => toggle(field, value)}>
                  {field === "issue" && "№ "}{typeset(value)}<X size={14} />
                </button>
              )))}
              <button className="catalog-link text-sm" onClick={reset}>Сбросить всё</button>
            </div>
          )}
          {storageError && <p role="status">После&nbsp;перезагрузки страницы изменения в&nbsp;избранном могут потеряться.</p>}
          {savedOnly && <p className="mt-3 text-sm text-muted-foreground">Избранное хранится в&nbsp;этом браузере.</p>}
          {isError && isUsingFallback && (
            <p role="status" className="mt-4 rounded-lg border p-3 text-sm">
              База временно недоступна. В&nbsp;резервной версии каталога могут отсутствовать новые записи.
            </p>
          )}
          {loading ? (
            <div className="mt-5 grid gap-2">{Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)}</div>
          ) : (
            <>
              <div className="catalog-stat">
                <span aria-live="polite">{publicationCount(filtered.length)}</span>
                <label className="relative flex items-center gap-1.5 font-medium text-foreground">
                  <ArrowDownWideNarrow size={16} className="hidden sm:block" />
                  <select aria-label="Сортировка" className="cursor-pointer appearance-none bg-transparent py-2 pr-5"
                    value={sort} onChange={e => { setSort(e.target.value as Sort); setPage(1); }}>
                    <option value="default">По&nbsp;умолчанию</option>
                    <option value="newest">Сначала новые</option>
                    <option value="oldest">Сначала старые</option>
                    <option value="title">По&nbsp;названию</option>
                    <option value="author">По&nbsp;автору</option>
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-0" />
                </label>
              </div>
              {!filtered.length && (
                <div className="py-16 text-center">
                  <p>{savedOnly && !collection.length ? "В\u00a0избранном пока нет публикаций" : "Ничего не найдено"}</p>
                  <button className="catalog-link mt-3" onClick={() => switchView(false)}>Все публикации</button>
                </div>
              )}
              {paginatedArticles.map(article => (
                <ArticleCard key={article.id} article={article} canEdit={!!user} saved={favorites.has(article.id)}
                  onSave={() => toggleFavorite(article.id)} onTopic={t => toggle("topics", t)}
                  onAuthor={name => toggle("authors", name)} />
              ))}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center flex-wrap gap-1">
                  <button
                    onClick={() => { setPage(Math.max(1, safePage - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={safePage <= 1}
                    className="px-3 py-1.5 rounded-md border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Назад
                  </button>
                  {(() => {
                    const pages: (number | "...")[] = [];
                    if (totalPages <= 7) {
                      for (let i = 1; i <= totalPages; i++) pages.push(i);
                    } else {
                      pages.push(1);
                      if (safePage > 3) pages.push("...");
                      for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) pages.push(i);
                      if (safePage < totalPages - 2) pages.push("...");
                      pages.push(totalPages);
                    }
                    return pages.map((p, idx) =>
                      p === "..." ? (
                        <span key={`ellipsis-${idx}`} className="px-2 py-1.5 text-sm text-muted-foreground">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => { setPage(p as number); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                          aria-current={p === safePage ? "page" : undefined}
                          className={`min-w-[36px] px-2 py-1.5 rounded-md border text-sm transition-colors ${
                            p === safePage
                              ? "border-input bg-secondary text-secondary-foreground font-semibold"
                              : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    );
                  })()}
                  <button
                    onClick={() => { setPage(Math.min(totalPages, safePage + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    disabled={safePage >= totalPages}
                    className="px-3 py-1.5 rounded-md border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Вперёд →
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <footer className="catalog-wrap mt-10 flex flex-wrap justify-between gap-3 border-t py-6 text-sm text-muted-foreground">
        <span>Библиография по&nbsp;частному праву · Роман Бевзенко</span>
        <a className="hidden items-center gap-1.5 font-medium text-primary hover:underline lg:inline-flex" href={BOOSTY_URL} target="_blank" rel="noopener noreferrer">
          Лекции, книги и&nbsp;статьи <ArrowUpRight size={16} />
        </a>
      </footer>
    </div>
  );
};

export default Index;
