import { createFileRoute, Link } from "@tanstack/react-router";
import { DoorOpen, NotebookPen, Plus, Users } from "lucide-react";
import { useState } from "react";

import {
  Field,
  FormDialog,
  Meter,
  PageHeader,
  PersonAvatar,
  Score,
  Segmented,
  SelectField,
  attendanceTone,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  CLASSES,
  TEACHERS,
  TOTALS,
  average,
  fmt,
  plural,
  type SchoolClass,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";

const TITLE = "Классы | Амид";
const DESCRIPTION = "Все классы школы по параллелям: руководители, кабинеты, успеваемость.";

export const Route = createFileRoute("/classes")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["level"]),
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
  component: ClassesPage,
});

const LEVELS = [
  { value: "all", label: "Вся школа", from: 1, to: 11 },
  { value: "primary", label: "Начальная", from: 1, to: 4 },
  { value: "middle", label: "Основная", from: 5, to: 9 },
  { value: "senior", label: "Старшая", from: 10, to: 11 },
] as const;

function ClassesPage() {
  const { level } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<SchoolClass | null>(null);
  const [adding, setAdding] = useState(false);
  const active = LEVELS.find((l) => l.value === level) ?? LEVELS[0];
  const grades = Array.from({ length: active.to - active.from + 1 }, (_, i) => active.from + i);

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Классы"
        description={`${TOTALS.classes} классов, в среднем ${Math.round(TOTALS.students / TOTALS.classes)} учеников в каждом`}
      >
        <Button onClick={() => setAdding(true)}>
          <Plus /> Создать класс
        </Button>
      </PageHeader>

      <Segmented
        label="Ступень"
        value={active.value}
        onChange={(value) =>
          void navigate({
            to: ".",
            search: (prev) => patchSearch(prev, { level: value === "all" ? undefined : value }),
            replace: true,
            resetScroll: false,
          })
        }
        options={LEVELS.map(({ value, label }) => ({ value, label }))}
      />

      <div className="space-y-4">
        {grades.map((grade) => {
          const list = CLASSES.filter((c) => c.grade === grade);
          return (
            <section
              key={grade}
              aria-label={`${grade} классы`}
              className="grid gap-3 md:grid-cols-[112px_minmax(0,1fr)] md:gap-5"
            >
              <div className="paper flex items-center justify-between rounded-2xl border bg-card px-4 py-3 md:flex-col md:items-start md:justify-center md:py-4">
                <h2 className="text-3xl font-semibold tracking-tight md:text-[40px] md:leading-none">
                  {grade}
                </h2>
                <p className="text-[13px] text-soft-foreground md:mt-2">
                  балл {fmt(average(list.map((c) => c.avg)), 2)}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
                {list.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelected(c)}
                    className="rounded-2xl border bg-card p-4 text-left shadow-card transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary-light hover:shadow-pop focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-hidden"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-12 min-w-14 items-center justify-center rounded-xl bg-primary-soft px-2 text-lg font-bold">
                        {c.id}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{c.teacher.name}</span>
                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                          {c.profile}
                        </span>
                      </span>
                      <Score value={c.avg} />
                    </span>
                    <span className="mt-4 flex items-center gap-4 text-[13px] text-soft-foreground">
                      <span className="flex items-center gap-1.5">
                        <Users className="size-4 text-primary" /> {c.students.length}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <DoorOpen className="size-4 text-primary" /> {c.room}
                      </span>
                      <span className="ml-auto flex items-center gap-2 tabular-nums">
                        <Meter
                          value={c.attendance}
                          tone={attendanceTone(c.attendance)}
                          label="Посещаемость"
                          className="w-14"
                        />
                        {Math.round(c.attendance)}%
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg gap-0 p-0">
          {selected && <ClassCard cls={selected} />}
        </DialogContent>
      </Dialog>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Новый класс"
        description="Укажите параллель, букву и классного руководителя."
        submitLabel="Создать класс"
        doneMessage="Форма класса заполнена"
      >
        <SelectField label="Параллель" options={Array.from({ length: 11 }, (_, i) => String(i + 1))} />
        <Field label="Буква" placeholder="Г" maxLength={1} required />
        <SelectField label="Классный руководитель" options={[...new Set(TEACHERS.map((t) => t.name))]} />
        <Field label="Кабинет" type="number" placeholder="204" />
      </FormDialog>
    </div>
  );
}

function ClassCard({ cls }: { cls: SchoolClass }) {
  const leaders = [...cls.students].sort((a, b) => b.avg - a.avg).slice(0, 4);
  const size = cls.students.length;
  return (
    <>
      <div className="paper rounded-t-2xl border-b bg-background p-6">
        <DialogTitle className="text-[34px] leading-none">{cls.id}</DialogTitle>
        <DialogDescription className="mt-2 text-soft-foreground">
          {cls.profile}, кабинет {cls.room}, {size} {plural(size, "ученик", "ученика", "учеников")}
        </DialogDescription>
      </div>
      <div className="space-y-6 p-6">
        <dl className="grid grid-cols-3 gap-4">
          {[
            ["Средний балл", fmt(cls.avg, 2)],
            ["Качество", `${cls.quality}%`],
            ["Сегодня в классе", `${cls.presentToday} из ${size}`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-soft-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="font-semibold">Лидеры класса</p>
          <ul className="mt-2 divide-y">
            {leaders.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-2.5 text-sm">
                <PersonAvatar name={s.name} />
                <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                <Score value={s.avg} />
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" asChild>
            <Link to="/students" search={{ cls: cls.id }}>
              <Users /> Ученики
            </Link>
          </Button>
          <Button asChild>
            <Link to="/gradebook" search={{ cls: cls.id }}>
              <NotebookPen /> Журнал
            </Link>
          </Button>
        </div>
      </div>
    </>
  );
}
