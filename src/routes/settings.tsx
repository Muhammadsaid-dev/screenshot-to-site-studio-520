import { createFileRoute } from "@tanstack/react-router";
import { Bell, CalendarRange, Plus, School, ShieldCheck } from "lucide-react";
import { useId, type ReactNode } from "react";

import {
  Field,
  LogoMark,
  PageHeader,
  Panel,
  PersonAvatar,
  SelectField,
  StatusBadge,
  demoToast,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BRAND, CURRENT_USER, TEACHERS } from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

const TITLE = "Настройки | Амид";
const DESCRIPTION = "Данные школы, учебный год, уведомления и доступ сотрудников.";

export const Route = createFileRoute("/settings")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["tab"]),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const TABS = [
  { id: "school", label: "Школа", icon: School },
  { id: "year", label: "Учебный год", icon: CalendarRange },
  { id: "alerts", label: "Уведомления", icon: Bell },
  { id: "access", label: "Доступ", icon: ShieldCheck },
] as const;

function SettingsPage() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader title="Настройки" description="Данные школы и правила работы системы" />
      <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <nav
          aria-label="Разделы настроек"
          className="-mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24 lg:flex-col"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={active.id === id ? "page" : undefined}
              onClick={() =>
                void navigate({
                  to: ".",
                  search: (prev) => patchSearch(prev, { tab: id === "school" ? undefined : id }),
                  replace: true,
                })
              }
              className={cn(
                "flex h-11 shrink-0 items-center gap-3 rounded-xl px-4 text-[15px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                active.id === id
                  ? "bg-card font-semibold shadow-card"
                  : "text-soft-foreground hover:bg-secondary",
              )}
            >
              <Icon className={cn("size-5", active.id === id && "text-primary")} />
              {label}
            </button>
          ))}
        </nav>
        <form
          key={active.id}
          className="min-w-0 animate-rise"
          onSubmit={(e) => {
            e.preventDefault();
            demoToast("Настройки проверены");
          }}
        >
          {active.id === "school" && <SchoolTab />}
          {active.id === "year" && <YearTab />}
          {active.id === "alerts" && <AlertsTab />}
          {active.id === "access" && <AccessTab />}
        </form>
      </div>
    </div>
  );
}

function Section({
  title,
  hint,
  action,
  children,
  save = true,
}: {
  title: string;
  hint: string;
  action?: ReactNode;
  children: ReactNode;
  save?: boolean;
}) {
  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-5 sm:px-7">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-soft-foreground">{hint}</p>
        </div>
        {action}
      </div>
      <div className="px-5 py-6 sm:px-7">{children}</div>
      {save && (
        <div className="flex justify-end gap-2 border-t bg-background px-5 py-4 sm:px-7">
          <Button type="reset" variant="outline">
            Вернуть как было
          </Button>
          <Button type="submit">Сохранить</Button>
        </div>
      )}
    </Panel>
  );
}

function SchoolTab() {
  return (
    <Section title="О школе" hint="Эти данные видны в отчётах и документах.">
      <div className="mb-7 flex flex-wrap items-center gap-5">
        <LogoMark className="size-[72px]" />
        <div>
          <p className="font-medium">Логотип школы</p>
          <p className="mt-0.5 text-[13px] text-soft-foreground">PNG или SVG, от 256 × 256</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2.5"
            onClick={() => demoToast("Загрузка логотипа появится в рабочей версии")}
          >
            Загрузить
          </Button>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Название" defaultValue={BRAND.name} />
        <SelectField label="Тип" defaultValue="Школа" options={["Школа", "Гимназия", "Лицей"]} />
        <Field label="Телефон" type="tel" placeholder="+000 00 000-00-00" />
        <Field label="Электронная почта" type="email" placeholder="school@example.com" />
        <Field label="Адрес" placeholder="Город, улица, дом" className="sm:col-span-2" />
      </div>
    </Section>
  );
}

const QUARTERS = [
  { name: "1-я четверть", from: "2026-09-01", to: "2026-10-30", state: "Завершена", tone: "neutral" },
  { name: "2-я четверть", from: "2026-11-09", to: "2026-12-25", state: "Идёт", tone: "success" },
  { name: "3-я четверть", from: "2027-01-11", to: "2027-03-19", state: "Впереди", tone: "info" },
  { name: "4-я четверть", from: "2027-03-29", to: "2027-05-28", state: "Впереди", tone: "info" },
] as const;

function YearTab() {
  return (
    <Section title="Учебный год 2026/27" hint="Даты четвертей и правила оценивания.">
      <ul className="divide-y rounded-2xl border">
        {QUARTERS.map((q) => (
          <li key={q.name} className="grid items-end gap-4 p-4 sm:grid-cols-[1fr_150px_150px] sm:p-5">
            <div className="flex items-center justify-between gap-3 self-center sm:flex-col sm:items-start sm:gap-2">
              <p className="font-medium">{q.name}</p>
              <StatusBadge tone={q.tone}>{q.state}</StatusBadge>
            </div>
            <Field label="Начало" type="date" defaultValue={q.from} />
            <Field label="Конец" type="date" defaultValue={q.to} />
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <SelectField label="Шкала оценок" defaultValue="5-балльная" options={["5-балльная", "10-балльная", "100-балльная"]} />
        <SelectField label="Учебная неделя" defaultValue="5 дней" options={["5 дней", "6 дней"]} />
      </div>
    </Section>
  );
}

const ALERTS = [
  { title: "Ученик отсутствует", hint: "Родителям, если ученик не отмечен на 1-м уроке", on: true },
  { title: "Новая оценка", hint: "Родителям и ученику в конце учебного дня", on: true },
  { title: "Замена урока", hint: "Учителям и классу сразу после изменения", on: true },
  { title: "Низкая успеваемость", hint: "Классному руководителю, если балл ниже 3,3", on: true },
  { title: "Еженедельная сводка", hint: "Администрации по понедельникам", on: false },
] as const;

function AlertsTab() {
  return (
    <Section title="Уведомления" hint="Кому и когда система отправляет сообщения.">
      <ul className="-my-2 divide-y">
        {ALERTS.map((a) => (
          <ToggleRow key={a.title} {...a} />
        ))}
      </ul>
    </Section>
  );
}

function ToggleRow({ title, hint, on }: { title: string; hint: string; on: boolean }) {
  const id = useId();
  return (
    <li className="flex items-center justify-between gap-5 py-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="mt-0.5 block text-[13px] text-soft-foreground">{hint}</span>
      </label>
      <Switch id={id} defaultChecked={on} />
    </li>
  );
}

const STAFF = [
  { name: CURRENT_USER.name, email: CURRENT_USER.email, role: "Завуч" },
  ...TEACHERS.slice(8, 13).map((t, i) => ({
    name: t.name,
    email: t.email,
    role: i === 0 ? "Директор" : i === 3 ? "Секретарь" : "Учитель",
  })),
];

function AccessTab() {
  return (
    <Section
      title="Доступ сотрудников"
      hint="Роль определяет, какие разделы видит человек."
      action={
        <Button type="button" onClick={() => demoToast("Приглашения появятся в рабочей версии")}>
          <Plus /> Пригласить
        </Button>
      }
    >
      <ul className="-my-3 divide-y">
        {STAFF.map((s) => (
          <li key={s.email} className="grid items-center gap-3 py-3.5 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="flex min-w-0 items-center gap-3">
              <PersonAvatar name={s.name} className="size-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{s.name}</p>
                <p className="truncate text-[13px] text-muted-foreground">{s.email}</p>
              </div>
            </div>
            <SelectField
              label={`Роль: ${s.name}`}
              defaultValue={s.role}
              options={["Директор", "Завуч", "Учитель", "Секретарь"]}
              className="[&>label]:sr-only"
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}
