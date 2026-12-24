import { Search, type LucideIcon } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BRAND, fmt } from "@/data/school";
import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "info" | "violet" | "neutral";

export const TONE_SOFT: Record<Tone, string> = {
  success: "bg-primary-soft text-primary-ink",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger-ink",
  info: "bg-info-soft text-info-ink",
  violet: "bg-violet-soft text-violet-ink",
  neutral: "bg-secondary text-soft-foreground",
};

export const TONE_SOLID: Record<Tone, string> = {
  success: "bg-primary",
  warning: "bg-warning",
  danger: "bg-destructive",
  info: "bg-info",
  violet: "bg-violet",
  neutral: "bg-muted-foreground",
};

/** The interface is a design prototype: actions that would save data say so. */
export const demoToast = (title: string) =>
  toast(title, { description: "Это макет интерфейса, данные не сохраняются." });

/* ---------- brand ---------- */

export function LogoMark({ className }: { className?: string }) {
  return <img src="/favicon.svg" alt="" className={cn("size-9 shrink-0", className)} />;
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={cn("leading-none", compact && "sr-only")}>
        <span className="block text-xl font-bold tracking-tight">{BRAND.name}</span>
        <span className="mt-1 block text-xs text-muted-foreground">{BRAND.tagline}</span>
      </span>
    </span>
  );
}

/* ---------- layout ---------- */

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight sm:text-[30px]">
          {title}
        </h1>
        <p className="mt-1.5 text-[15px] text-soft-foreground">{description}</p>
      </div>
      {children ? <div className="flex shrink-0 flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("min-w-0 rounded-2xl border bg-card shadow-card", className)}
      {...props}
    />
  );
}

export function PanelHeader({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
      <div className="min-w-0">
        <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
        {hint ? <p className="mt-1 text-[13px] text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function MetricStrip({
  items,
}: {
  items: readonly { label: string; value: ReactNode; note: string; icon: LucideIcon }[];
}) {
  return (
    <Panel className="grid grid-cols-2 overflow-hidden lg:grid-cols-4">
      {items.map(({ label, value, note, icon: Icon }, i) => (
        <div
          key={label}
          className={cn(
            "p-4 sm:p-5",
            i % 2 === 1 && "border-l",
            i > 1 && "border-t lg:border-t-0",
            i === 2 && "lg:border-l",
          )}
        >
          <p className="flex items-center gap-2 text-[13px] text-soft-foreground">
            <Icon className="size-4 shrink-0 text-primary" />
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
        </div>
      ))}
    </Panel>
  );
}

/* ---------- people ---------- */

const AVATAR_TONES: readonly Tone[] = ["success", "info", "warning", "violet", "neutral"];

export function PersonAvatar({ name, className }: { name: string; className?: string }) {
  const [last = "", first = ""] = name.split(" ");
  const code = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const tone = AVATAR_TONES[code % AVATAR_TONES.length] ?? "neutral";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold select-none",
        TONE_SOFT[tone],
        className,
      )}
    >
      {last.charAt(0)}
      {first.charAt(0)}
    </span>
  );
}

/* ---------- data display ---------- */

export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
        TONE_SOFT[tone],
      )}
    >
      <span className={cn("size-1.5 rounded-full", TONE_SOLID[tone])} />
      {children}
    </span>
  );
}

export const scoreTone = (value: number): Tone =>
  value >= 4.5 ? "success" : value >= 3.5 ? "neutral" : value >= 2.8 ? "warning" : "danger";

export function Score({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-11 items-center justify-center rounded-lg px-2 text-[13px] font-semibold tabular-nums",
        TONE_SOFT[scoreTone(value)],
        className,
      )}
    >
      {fmt(value, 2)}
    </span>
  );
}

export function Meter({
  value,
  max = 100,
  tone = "success",
  label,
  className,
}: {
  value: number;
  max?: number;
  tone?: Tone;
  label: string;
  className?: string;
}) {
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("block h-1.5 overflow-hidden rounded-full bg-secondary", className)}
    >
      <span
        className={cn("block h-full rounded-full", TONE_SOLID[tone])}
        style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
      />
    </span>
  );
}

export const attendanceTone = (value: number): Tone =>
  value >= 90 ? "success" : value >= 80 ? "warning" : "danger";

export function ChartTip({
  active,
  label,
  payload,
  unit = "",
  digits = 1,
}: {
  active?: boolean;
  label?: string | number;
  payload?: readonly { name?: string | number; value?: unknown; color?: string }[];
  unit?: string;
  digits?: number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-popover px-3.5 py-2.5 text-[13px] shadow-pop">
      <p className="mb-1.5 font-medium">{label}</p>
      {payload.map((row) => (
        <p key={String(row.name)} className="flex items-center gap-2 leading-6 text-soft-foreground">
          <span className="size-2 rounded-full" style={{ background: row.color }} />
          {row.name}
          <span className="ml-auto pl-4 font-semibold text-foreground tabular-nums">
            {fmt(Number(row.value), digits)}
            {unit}
          </span>
        </p>
      ))}
    </div>
  );
}

export const AXIS = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 12, fill: "var(--muted-foreground)" },
} as const;

export function EmptyState({ title, onReset }: { title: string; onReset: () => void }) {
  return (
    <div className="paper flex flex-col items-center px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl border bg-card shadow-card">
        <Search className="size-5 text-primary" />
      </span>
      <p className="mt-4 font-semibold">{title}</p>
      <p className="mt-1 text-sm text-soft-foreground">Измените запрос или сбросьте фильтры.</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onReset}>
        Сбросить фильтры
      </Button>
    </div>
  );
}

/* ---------- controls ---------- */

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  // Follow outside resets without losing the cursor while typing.
  if (value !== seen) {
    setSeen(value);
    if (value === "") setText("");
  }
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value);
        }}
        className="pl-10"
      />
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  options,
  label,
  allLabel,
  className,
}: {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  options: readonly (string | { value: string; label: string })[];
  label: string;
  allLabel?: string;
  className?: string;
}) {
  return (
    <Select value={value ?? "all"} onValueChange={(v) => onChange(v === "all" ? undefined : v)}>
      <SelectTrigger aria-label={label} className={cn("w-auto min-w-36", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {allLabel ? <SelectItem value="all">{allLabel}</SelectItem> : null}
        {options.map((o) => {
          const option = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: ReactNode }[];
  label: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex max-w-full overflow-x-auto rounded-xl bg-secondary p-1", className)}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-8 flex-1 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
            o.value === value
              ? "bg-card text-foreground shadow-xs"
              : "text-soft-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  hint,
  className,
  ...props
}: ComponentProps<typeof Input> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function SelectField({
  label,
  options,
  defaultValue,
  className,
}: {
  label: string;
  options: readonly string[];
  defaultValue?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select {...(defaultValue === undefined ? {} : { defaultValue })}>
        <SelectTrigger id={id}>
          <SelectValue placeholder="Выберите" />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  doneMessage,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  submitLabel: string;
  doneMessage: string;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 p-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onOpenChange(false);
            demoToast(doneMessage);
          }}
        >
          <DialogHeader className="border-b px-6 py-5">
            <DialogTitle className="text-xl">{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-x-4 gap-y-5 px-6 py-6 sm:grid-cols-2">{children}</div>
          <DialogFooter className="border-t bg-background px-6 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Отмена
            </Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
