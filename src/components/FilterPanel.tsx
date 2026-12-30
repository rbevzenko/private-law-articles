import { SlidersHorizontal } from "lucide-react";
import MultiSelectFilter from "@/components/MultiSelectFilter";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { buildFacets, type Field, type Selection } from "@/lib/catalog";

interface Props {
  facets: ReturnType<typeof buildFacets>;
  selection: Selection;
  onToggle: (field: Field, value: string) => void;
  onClear: () => void;
  mobile?: boolean;
}

export default function FilterPanel({ facets, selection, onToggle, onClear, mobile }: Props) {
  const groups = facets.map(({ field, options }) => (
    <MultiSelectFilter key={field} field={field} options={options} selected={selection[field]} onToggle={onToggle} />
  ));
  const title = <><SlidersHorizontal size={19} className="text-primary" />Фильтры</>;
  if (!mobile) return (
    <aside className="hidden border-r pr-6 lg:block">
      <h2 className="flex items-center gap-2.5 text-xl font-semibold">{title}</h2>
      {groups}
    </aside>
  );
  return (
    <Sheet>
      <SheetTrigger className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-lg border lg:hidden" aria-label="Фильтры">
        <SlidersHorizontal size={19} />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined} className="catalog-theme flex w-[94%] flex-col">
        <SheetTitle className="flex items-center gap-2.5">{title}</SheetTitle>
        <div className="overflow-y-auto overscroll-contain">{groups}</div>
        <div className="flex items-center justify-between">
          <button className="catalog-link" onClick={onClear}>Сбросить фильтры</button>
          <SheetClose className="catalog-action">Готово</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
