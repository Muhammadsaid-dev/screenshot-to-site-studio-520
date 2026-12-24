import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis } from "recharts";

import {
  AXIS,
  Field,
  FormDialog,
  Meter,
  PageHeader,
  Panel,
  PersonAvatar,
  Score,
  Segmented,
  SelectField,
  scoreTone,
} from "@/components/kit";
import { SubjectIcon } from "@/components/subject";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  CLASSES,
  SUBJECTS,
  fmt,
  plural,
  teachersForSubject,
  type Area,
  type Subject,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

const TITLE = "Предметы | Амид";
const DESCRIPTION = "Учебные предметы школы: часы, педагоги и средний балл.";

export const Route = createFileRoute("/subjects")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["area"]),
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
  component: SubjectsPage,
});

const AREAS: readonly Area[] = [
  "Точные науки",
  "Языки",
  "Естествознание",
  "Общество",
  "Искусство и спорт",
];

const COLUMNS =
  "lg:grid-cols-[minmax(0,2.2fr)_minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.5fr)]";

const classesFor = (s: Subject) => CLASSES.filter((c) => c.grade >= s.from && c.grade <= s.to);

function SubjectsPage() {
  const { area } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<Subject | null>(null);
  const [adding, setAdding] = useState(false);
  const active = AREAS.find((a) => a === area);
  const list = active ? SUBJECTS.filter((s) => s.area === active) : SUBJECTS;

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Предметы"
        description={`${SUBJECTS.length} ${plural(SUBJECTS.length, "предмет", "предмета", "предметов")} в учебном плане`}
      >
        <Button onClick={() => setAdding(true)}>
          <Plus /> Добавить предмет
        </Button>
      </PageHeader>

      <Segmented<string>
        label="Направление"
        value={active ?? "all"}
        onChange={(value) =>
          void navigate({
            to: ".",
            search: (prev) => patchSearch(prev, { area: value === "all" ? undefined : value }),
            replace: true,
            resetScroll: false,
          })
        }
        options={[{ value: "all", label: "Все" }, ...AREAS.map((a) => ({ value: a, label: a }))]}
      />

      <Panel className="overflow-hidden">
        <div
          className={cn(
            "hidden gap-5 border-b bg-background px-6 py-3 text-[13px] text-muted-foreground lg:grid",
            COLUMNS,
          )}
          aria-hidden
        >
          <span>Предмет</span>
          <span>В каких классах</span>
          <span>В неделю</span>
          <span>Учителя</span>
          <span>Средний балл</span>
        </div>
        <ul className="divide-y">
          {list.map((s) => {
            const staff = teachersForSubject(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setSelected(s)}
                  className={cn(
                    "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 px-4 py-4 text-left transition-colors hover:bg-background focus-visible:bg-primary-soft focus-visible:outline-hidden sm:px-6",
                    COLUMNS,
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3.5">
                    <SubjectIcon subject={s} className="size-11" />
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold">{s.name}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">
                        {s.area}
                      </span>
                    </span>
                  </span>
                  <span className="order-last col-span-2 flex gap-1 lg:order-none lg:col-span-1">
                    {Array.from({ length: 11 }, (_, i) => {
                      const on = i + 1 >= s.from && i + 1 <= s.to;
                      return (
                        <span
                          key={i}
                          className={cn(
                            "flex h-7 max-w-7 flex-1 items-center justify-center rounded-md text-xs tabular-nums",
                            on ? "bg-primary-soft font-semibold" : "text-input",
                          )}
                        >
                          {i + 1}
                        </span>
                      );
                    })}
                  </span>
                  <span className="hidden text-sm lg:block">
                    {s.hours} {plural(s.hours, "час", "часа", "часов")}
                  </span>
                  <span className="hidden -space-x-2 lg:flex">
                    {staff.slice(0, 3).map((t) => (
                      <PersonAvatar key={t.id} name={t.name} className="size-8 text-xs ring-2 ring-card" />
                    ))}
                    {staff.length > 3 && (
                      <span className="inline-flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-soft-foreground ring-2 ring-card">
                        +{staff.length - 3}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-3">
                    <Meter
                      value={s.avg}
                      max={5}
                      label="Средний балл"
                      className="hidden flex-1 lg:block"
                      tone={scoreTone(s.avg) === "warning" ? "warning" : "success"}
                    />
                    <Score value={s.avg} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-[460px]">
          {selected && <SubjectDetails subject={selected} />}
        </SheetContent>
      </Sheet>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Новый предмет"
        description="Предмет можно будет добавить в расписание и журнал."
        submitLabel="Добавить предмет"
        doneMessage="Форма предмета заполнена"
      >
        <Field label="Название" placeholder="Астрономия" required className="sm:col-span-2" />
        <SelectField label="Направление" options={AREAS} />
        <Field label="Часов в неделю" type="number" min={1} max={8} placeholder="2" />
        <Field label="С какого класса" type="number" min={1} max={11} placeholder="10" />
        <Field label="По какой класс" type="number" min={1} max={11} placeholder="11" />
      </FormDialog>
    </div>
  );
}

function SubjectDetails({ subject: s }: { subject: Subject }) {
  const classes = classesFor(s);
  const staff = teachersForSubject(s.id);
  const shift = s.avg - 4.1;
  const data = Array.from({ length: s.to - s.from + 1 }, (_, i) => {
    const grade = s.from + i;
    const own = classes.filter((c) => c.grade === grade);
    const base = own.reduce((sum, c) => sum + c.avg, 0) / own.length;
    return { grade, avg: Number(Math.min(5, base + shift).toFixed(2)) };
  });
  const totalHours = classes.length * s.hours;
  return (
    <>
      <div className="paper border-b bg-background px-6 pt-10 pb-6">
        <SubjectIcon subject={s} className="size-14 ring-4 ring-card" />
        <SheetTitle className="mt-4 text-[22px] tracking-tight">{s.name}</SheetTitle>
        <SheetDescription className="mt-0.5 text-soft-foreground">
          {s.area}, {s.from}–{s.to} классы
        </SheetDescription>
      </div>
      <div className="space-y-7 p-6">
        <dl className="grid grid-cols-3 gap-4">
          {[
            ["Балл", fmt(s.avg, 2)],
            ["Классов", String(classes.length)],
            ["Часов в неделю", String(totalHours)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-soft-foreground">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <section>
          <h3 className="font-semibold">Балл по параллелям</h3>
          <div className="mt-2 h-44">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 20, left: 0, right: 0, bottom: 0 }}>
                <XAxis dataKey="grade" {...AXIS} interval={0} />
                <Bar dataKey="avg" fill="var(--primary-light)" radius={8} maxBarSize={36}>
                  <LabelList
                    dataKey="avg"
                    position="top"
                    formatter={(v: number) => fmt(v, 1)}
                    style={{ fontSize: 11, fontWeight: 600, fill: "var(--foreground)" }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section>
          <h3 className="font-semibold">Педагоги</h3>
          <ul className="mt-2 divide-y">
            {staff.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3 text-sm">
                <PersonAvatar name={t.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.name}</p>
                  <p className="text-[13px] text-muted-foreground">{t.category}</p>
                </div>
                <span className="text-soft-foreground tabular-nums">{t.hours} ч</span>
              </li>
            ))}
          </ul>
        </section>
        <Button className="w-full" asChild>
          <Link to="/gradebook" search={{ cls: classes[0]?.id ?? "9А", subject: s.id }}>
            Открыть журнал
          </Link>
        </Button>
      </div>
    </>
  );
}
