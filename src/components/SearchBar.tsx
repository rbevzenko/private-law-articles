import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      if (e.target instanceof HTMLElement && e.target.closest("input,textarea,select,[contenteditable]")) return;
      e.preventDefault();
      input.current?.focus();
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  return (
    <div className="catalog-input flex min-w-0 flex-1 items-center gap-2.5 text-muted-foreground">
      <Search className="shrink-0" size={20} />
      <input ref={input} value={value} onChange={e => onChange(e.target.value)}
        aria-label="Поиск по названию, автору или изданию" aria-keyshortcuts="/"
        placeholder="Поиск по каталогу" className="min-w-0 flex-1 bg-transparent text-foreground outline-none" />
      {value ? (
        <button aria-label="Очистить поиск" onClick={() => { onChange(""); input.current?.focus(); }} className="p-1">
          <X size={18} />
        </button>
      ) : <kbd className="hidden rounded border px-2 py-0.5 text-sm lg:block">/</kbd>}
    </div>
  );
}
