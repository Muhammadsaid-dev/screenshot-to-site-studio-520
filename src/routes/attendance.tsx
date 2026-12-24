import { createFileRoute } from "@tanstack/react-router";
import { CheckCheck, Save } from "lucide-react";
import { useState } from "react";

import {
  FilterSelect,
  Meter,
  PageHeader,
  Panel,
  PanelHeader,
  PersonAvatar,
  attendanceTone,
  demoToast,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import {
  CLASSES,
  DECEMBER,
  PARALLELS,
  TODAY,
  TOTALS,
  classById,
  fmt,
  plural,
  type DayMark,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

const TITLE = "Посещаемость | Амид";
const DESCRIPTION = "Отметка присутствия по классам и посещаемость школы за месяц.";

export const Route = createFileRoute("/attendance")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["cls"]),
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
  component: AttendancePage,
});

const MARKS: readonly { value: DayMark; label: string; short: string; on: string; bar: string }[] = [
  { value: "present", label: "Присутствует", short: "П", on: "bg-primary text-primary-foreground", bar: "bg-primary" },
  { value: "late", label: "Опоздал", short: "О", on: "bg-warning text-foreground", bar: "bg-warning" },
  { value: "sick", label: "Болеет", short: "Б", on: "bg-info text-primary-foreground", bar: "bg-info" },
  { value: "absent", label: "Нет без причины", short: "Н", on: "bg-destructive text-destructive-foreground", bar: "bg-destructive" },
];

function heat(value: number): string {
  if (value >= 95) return "bg-primary";
  if (value >= 94) return "bg-primary-mid";
  if (value >= 93) return "bg-primary-light";
  if (value >= 92) return "bg-primary-light/50";
  return "bg-warning-soft";
}

const LAGGING = [...CLASSES]
  .map((c) => ({ id: c.id, value: (c.presentToday / c.students.length) * 100 }))
  .sort((a, b) => a.value - b.value)
  .slice(0, 5);

function AttendancePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const cls = classById(search.cls);
  const [edits, setEdits] = useState<Record<string, DayMark>>({});

  const rows = cls.students.map((s) => ({ student: s, mark: edits[s.id] ?? s.today }));
  const counts = MARKS.map((m) => ({ ...m, count: rows.filter((r) => r.mark === m.value).length }));
  const inClass = rows.filter((r) => r.mark === "present" || r.mark === "late").length;

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Посещаемость"
        description={`${TODAY.label}. В школе ${TOTALS.presentToday} из ${TOTALS.students} ${plural(TOTALS.students, "ученика", "учеников", "учеников")}`}
      />

      <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <Panel className="overflow-hidden lg:col-span-7 xl:col-span-8">
          <div className="border-b p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterSelect
                label="Класс"
                value={cls.id}
                onChange={(id) =>
                  void navigate({
                    to: ".",
                    search: (prev) => patchSearch(prev, { cls: id }),
                    replace: true,
                    resetScroll: false,
                  })
                }
                options={CLASSES.map((c) => ({ value: c.id, label: `${c.id} класс` }))}
              />
              <Button
                variant="outline"
                onClick={() =>
                  setEdits((prev) => ({
                    ...prev,
                    ...Object.fromEntries(cls.students.map((s) => [s.id, "present" as const])),
                  }))
                }
              >
                <CheckCheck /> Все на месте
              </Button>
              <Button
                className="sm:ml-auto"
                onClick={() => demoToast(`${cls.id}: отмечено ${inClass} из ${rows.length}`)}
              >
                <Save /> Сохранить
              </Button>
            </div>
            <div className="mt-5 flex h-2.5 gap-1" aria-hidden>
              {counts
                .filter((c) => c.count > 0)
                .map((c) => (
                  <span
                    key={c.value}
                    className={cn("rounded-full transition-[flex-grow] duration-500", c.bar)}
                    style={{ flexGrow: c.count, flexBasis: 0 }}
                  />
                ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-soft-foreground">
              {counts.map((c) => (
                <li key={c.value} className="flex items-center gap-2">
                  <span className={cn("size-2 rounded-full", c.bar)} />
                  {c.label}
                  <b className="font-semibold text-foreground tabular-nums">{c.count}</b>
                </li>
              ))}
            </ul>
          </div>

          <ul className="divide-y">
            {rows.map(({ student, mark }) => (
              <li
                key={student.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PersonAvatar name={student.name} className="hidden sm:inline-flex" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{student.name}</p>
                    <p className="text-xs text-muted-foreground">За год {student.attendance}%</p>
                  </div>
                </div>
                <div role="group" aria-label={student.name} className="flex gap-1">
                  {MARKS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      title={m.label}
                      aria-label={m.label}
                      aria-pressed={mark === m.value}
                      onClick={() => setEdits((prev) => ({ ...prev, [student.id]: m.value }))}
                      className={cn(
                        "size-9 rounded-[10px] text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:outline-hidden",
                        mark === m.value
                          ? m.on
                          : "bg-secondary text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {m.short}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-5 lg:col-span-5 lg:space-y-6 xl:col-span-4">
          <Panel className="pb-5">
            <PanelHeader title="Декабрь" hint="Посещаемость школы по дням, %" />
            <div className="mt-4 grid grid-cols-5 gap-1.5 px-5 sm:px-6">
              {["Пн", "Вт", "Ср", "Чт", "Пт"].map((d) => (
                <span key={d} className="pb-1 text-center text-xs text-muted-foreground">
                  {d}
                </span>
              ))}
              {DECEMBER.flat().map((cell, i) => {
                if (!cell) return <span key={i} />;
                const [day, value] = cell;
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex h-14 flex-col justify-between rounded-xl px-2.5 py-1.5",
                      value === null ? "paper border" : heat(value),
                      day === 24 && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                    )}
                  >
                    <span className="text-xs">{day}</span>
                    <span className="text-right text-[13px] font-semibold tabular-nums">
                      {value === null ? "" : fmt(value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="pb-5">
            <PanelHeader title="Больше всего отсутствующих" hint="Классы с низкой явкой сегодня" />
            <ul className="mt-4 space-y-3.5 px-5 sm:px-6">
              {LAGGING.map((c) => (
                <li key={c.id} className="grid grid-cols-[40px_minmax(0,1fr)_52px] items-center gap-3 text-sm">
                  <span className="font-semibold">{c.id}</span>
                  <Meter value={c.value} tone={attendanceTone(c.value)} label={`Явка ${c.id}`} className="h-2" />
                  <span className="text-right tabular-nums">{fmt(c.value)}%</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t px-5 pt-4 text-[13px] text-soft-foreground sm:px-6">
              Всего параллелей: {PARALLELS.length}, средняя явка {fmt(TOTALS.attendanceToday)}%
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
