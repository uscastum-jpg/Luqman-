import { useState, useRef, useEffect } from "react";
import { correctSpelling } from "../lib/spelling";

interface Props {
  value: string;
  onChange: (val: string) => void;
  suggestions: string[];
  placeholder?: string;
}

export default function AutocompleteInput({ value, onChange, suggestions, placeholder }: Props) {
  const [show, setShow] = useState(false);
  const [filtered, setFiltered] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const match = suggestions.filter(s => s.toLowerCase().startsWith(value.toLowerCase()));
      setFiltered(match);
    } else {
      setFiltered([]);
    }
  }, [value, suggestions]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShow(false);
        // Correct spelling on blur
        if (value) {
          const corrected = correctSpelling(value);
          if (corrected !== value) onChange(corrected);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, onChange]);

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="text"
        value={value}
        onFocus={() => setShow(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setShow(true);
        }}
        placeholder={placeholder}
        className="w-full bg-[#1A1B1E] border border-white/5 rounded px-2 py-1 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-orange-500/50 outline-none"
      />
      {show && filtered.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 top-full mt-1 bg-[#1A1B1E] border border-white/10 rounded shadow-xl max-h-40 overflow-y-auto">
          {filtered.map((item) => (
            <li
              key={item}
              onClick={() => {
                onChange(item);
                setShow(false);
              }}
              className="px-3 py-2 text-sm hover:bg-orange-500/20 cursor-pointer border-b border-white/5 last:border-0"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
