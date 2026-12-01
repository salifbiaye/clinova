"use client";

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type Option = { value: string; label: string; disabled: boolean };

/** Lit les `<option>` passés en enfants (y compris via `.map()` et fragments) — API identique au `<select>` natif. */
function parseOptions(children: ReactNode): Option[] {
  const result: Option[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as { value?: string | number; children?: ReactNode; disabled?: boolean };
    if (child.type === "option") {
      const label = Children.toArray(props.children).join("");
      result.push({ value: String(props.value ?? label), label, disabled: !!props.disabled });
    } else if (props.children) {
      result.push(...parseOptions(props.children));
    }
  });
  return result;
}

const triggerClass =
  "flex w-full cursor-pointer items-center justify-between gap-2 border border-line bg-card px-3 py-2.5 text-left text-base text-ink-900 transition-colors duration-200 outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:bg-paper-dim disabled:opacity-50 aria-[invalid=true]:border-danger sm:text-[15px]";

/**
 * Sélecteur à l'apparence de l'application (remplace le `<select>` natif, dont la liste déroulante
 * est dessinée par le navigateur avec sa propre police et ses propres couleurs). Mêmes props que
 * `<select>` : `value`, `onChange` (reçoit `e.target.value`), `name`, `disabled`, `<option>` en enfants.
 * La liste est rendue dans un portail pour ne jamais être rognée par une fenêtre ou un panneau.
 */
export function Select({
  value,
  defaultValue,
  onChange,
  children,
  className,
  name,
  disabled,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: Omit<ComponentProps<"select">, "onChange" | "value"> & {
  value?: string | number;
  onChange?: (e: ChangeEvent<HTMLSelectElement>) => void;
}) {
  const options = parseOptions(children);
  const [internal, setInternal] = useState(String(defaultValue ?? options[0]?.value ?? ""));
  const current = value !== undefined ? String(value) : internal;
  const selected = options.find((o) => o.value === current);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const reposition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom - 12;
    const spaceAbove = r.top - 12;
    const below = spaceBelow >= 180 || spaceBelow >= spaceAbove;
    setPos({
      left: r.left,
      width: r.width,
      ...(below ? { top: r.bottom + 4 } : { bottom: window.innerHeight - r.top + 4 }),
      maxH: Math.max(120, Math.min(280, below ? spaceBelow : spaceAbove)),
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    reposition();
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent | TouchEvent) {
      const t = e.target as Node;
      if (triggerRef.current?.contains(t) || listRef.current?.contains(t)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, reposition]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList() {
    if (disabled) return;
    const idx = options.findIndex((o) => o.value === current && !o.disabled);
    setActive(idx >= 0 ? idx : Math.max(0, options.findIndex((o) => !o.disabled)));
    setOpen(true);
  }

  function choose(option: Option) {
    if (option.disabled) return;
    setInternal(option.value);
    setOpen(false);
    triggerRef.current?.focus();
    if (option.value !== current) {
      const target = { value: option.value, name: name ?? "" };
      onChange?.({ target, currentTarget: target } as unknown as ChangeEvent<HTMLSelectElement>);
    }
  }

  function step(from: number, dir: 1 | -1) {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) {
      if (!options[i].disabled) return i;
    }
    return from;
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "Escape":
        // Ne doit pas fermer la fenêtre / le panneau qui contient le sélecteur.
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        break;
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => step(i, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => step(i, -1));
        break;
      case "Home":
        e.preventDefault();
        setActive(step(-1, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(step(options.length, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (options[active]) choose(options[active]);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  return (
    <div className={cn("relative block", className)}>
      {name && <input type="hidden" name={name} value={current} />}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(triggerClass, open && "border-brand ring-2 ring-brand/25")}
      >
        <span className={cn("truncate", !selected && "text-ink-400")}>{selected?.label ?? "—"}</span>
        <ChevronDown
          size={16}
          className={cn("shrink-0 text-ink-600 transition-transform duration-200", open && "rotate-180")}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            style={{
              position: "fixed",
              left: pos.left,
              width: pos.width,
              top: pos.top,
              bottom: pos.bottom,
              maxHeight: pos.maxH,
            }}
            className="z-[80] overflow-y-auto border border-line bg-card py-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.35)]"
          >
            {options.map((o, i) => {
              const isSelected = o.value === current;
              return (
                <div
                  key={`${o.value}-${i}`}
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={o.disabled}
                  onMouseEnter={() => !o.disabled && setActive(i)}
                  // mousedown (et non click) + preventDefault : le bouton garde le focus clavier.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(o);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-[14px] transition-colors duration-100",
                    o.disabled && "cursor-not-allowed opacity-40",
                    i === active && !o.disabled && "bg-paper-dim",
                    isSelected ? "font-semibold text-brand-ink" : "text-ink-900"
                  )}
                >
                  <span className="truncate">{o.label}</span>
                  {isSelected && <Check size={15} className="shrink-0" />}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
