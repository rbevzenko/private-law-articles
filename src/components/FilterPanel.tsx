import { useRef, useState } from "react";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import MultiSelectFilter, { FilterList } from "@/components/MultiSelectFilter";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { buildFacets, labels, type Field, type Selection } from "@/lib/catalog";

interface Props {
  facets: ReturnType<typeof buildFacets>;
  selection: Selection;
  onToggle: (field: Field, value: string) => void;
  onClear: () => void;
  mobile?: boolean;
}

export default function FilterPanel({ facets, selection, onToggle, onClear, mobile }: Props) {
  const [expanded, setExpanded] = useState<Field | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const active = facets.find(({ field }) => field === expanded);
  function expand(field: Field, button: HTMLButtonElement) {
    trigger.current = button;
    setExpanded(field);
  }
  function back() {
    setExpanded(null);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }
  const groups = facets.map(({ field, options }) => (
    <MultiSelectFilter key={field} field={field} options={options} selected={selection[field]} onToggle={onToggle}
      onExpand={mobile ? expand : undefined} />
  ));
  const title = <><SlidersHorizontal size={19} className="text-primary" />Фильтры</>;
  if (!mobile) return (
    <aside className="hidden border-r pr-6 lg:block">
      <h2 className="flex items-center gap-2.5 text-xl font-semibold">{title}</h2>
      {groups}
    </aside>
  );
  return (
    <Sheet onOpenChange={open => { if (!open) setExpanded(null); }}>
      <SheetTrigger className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-lg border lg:hidden" aria-label="Фильтры">
        <SlidersHorizontal size={19} />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined} className="catalog-theme flex h-[100dvh] w-[94%] flex-col overflow-hidden">
        <SheetTitle className="flex shrink-0 items-center gap-2.5 pr-6">
          {active ? (
            <>
              <button type="button" aria-label="Назад к фильтрам" className="-my-2 -ml-2 p-2" onClick={back} autoFocus>
                <ArrowLeft size={20} />
              </button>
              {labels[active.field]}
            </>
          ) : title}
        </SheetTitle>
        {/* Keep the overview mounted so returning from a long list preserves its scroll position. */}
        <div hidden={!!active} className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y touch-pinch-zoom"
          onTouchMove={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}>
          {groups}
        </div>
        {active ? (
          <>
            <FilterList {...active} selected={selection[active.field]} onToggle={onToggle} />
            <button type="button" className="catalog-action self-end" onClick={back}>Готово</button>
          </>
        ) : (
          <div className="flex shrink-0 items-center justify-between">
            <button className="catalog-link" onClick={onClear}>Сбросить фильтры</button>
            <SheetClose className="catalog-action">Готово</SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
