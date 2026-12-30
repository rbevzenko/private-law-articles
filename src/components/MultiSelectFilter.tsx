import { searchKey, typeset } from "@/lib/typography";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { labels, type Field } from "@/lib/catalog";

interface Props {
  field: Field;
  options: [string, number][];
  selected: string[];
  onToggle: (field: Field, value: string) => void;
}

export default function MultiSelectFilter({ field, options, selected, onToggle }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const limit = field === "topics" ? 6 : 4;
  const title = labels[field];
  const option = ([value, count]: [string, number]) => (
    <label key={value} className="facet-option">
      <input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(field, value)} />
      <span className="flex-1">{typeset(value)}</span>
      <span className="text-xs text-muted-foreground">{count}</span>
    </label>
  );
  if (!options.length) return null;
  const term = searchKey(query);
  const matches = open ? options.filter(([v]) => !term || searchKey(v).includes(term)) : [];
  return (
    <section className="facet">
      <h3>{title}</h3>
      {options.slice(0, limit).map(option)}
      {options.length > limit && (
        <Dialog open={open} onOpenChange={v => { setOpen(v); setQuery(""); }}>
          <DialogTrigger className="catalog-link mt-2 text-[13px]">
            Все {title.toLowerCase()} ({options.length}) <ChevronDown size={15} />
          </DialogTrigger>
          <DialogContent aria-describedby={undefined} className="catalog-theme flex max-h-[85dvh] w-[94%] flex-col rounded-xl">
            <DialogTitle>{title}</DialogTitle>
            <input type="search" aria-label="Поиск в фильтре" placeholder="Поиск" className="catalog-input shrink-0"
              value={query} onChange={e => setQuery(e.target.value)} />
            <div className="min-h-0 overflow-y-auto overscroll-contain">
              {matches.length ? matches.map(option) : <p>Ничего не найдено</p>}
            </div>
            <DialogClose className="catalog-action self-end">Готово</DialogClose>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
