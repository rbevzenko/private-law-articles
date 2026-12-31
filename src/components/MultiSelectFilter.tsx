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

function Options({ field, options, selected, onToggle }: Props) {
  return options.map(([value, count]) => (
    <label key={value} className="facet-option">
      <input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(field, value)} />
      <span className="flex-1">{typeset(value)}</span>
      <span className="text-xs text-muted-foreground">{count}</span>
    </label>
  ));
}

export function FilterList(props: Props) {
  const [query, setQuery] = useState("");
  const term = searchKey(query);
  const matches = term ? props.options.filter(([v]) => searchKey(v).includes(term)) : props.options;
  return (
    <>
      <input type="search" aria-label="Поиск в фильтре" placeholder="Поиск" className="catalog-input shrink-0"
        value={query} onChange={e => setQuery(e.target.value)} />
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y">
        {matches.length ? <Options {...props} options={matches} /> : <p>Ничего не найдено</p>}
      </div>
    </>
  );
}

export default function MultiSelectFilter({ onExpand, ...props }: Props & {
  onExpand?: (field: Field, trigger: HTMLButtonElement) => void;
}) {
  const { field, options } = props;
  if (!options.length) return null;
  const limit = field === "topics" ? 6 : 4;
  const title = labels[field];
  const more = (
    <button type="button" className="catalog-link mt-2 text-[13px]"
      onClick={onExpand && (e => onExpand(field, e.currentTarget))}>
      Все {title.toLowerCase()} ({options.length}) <ChevronDown size={15} />
    </button>
  );
  return (
    <section className="facet">
      <h3>{title}</h3>
      <Options {...props} options={options.slice(0, limit)} />
      {options.length > limit && (onExpand ? more : (
        <Dialog>
          <DialogTrigger asChild>{more}</DialogTrigger>
          <DialogContent aria-describedby={undefined} className="catalog-theme flex max-h-[85dvh] w-[94%] flex-col rounded-xl">
            <DialogTitle>{title}</DialogTitle>
            <FilterList {...props} />
            <DialogClose className="catalog-action self-end">Готово</DialogClose>
          </DialogContent>
        </Dialog>
      ))}
    </section>
  );
}
