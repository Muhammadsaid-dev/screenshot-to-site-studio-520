import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Clock, Mail, Phone, Plus, UserCheck, Users } from "lucide-react";
import { useState } from "react";

import {
  EmptyState,
  Field,
  FilterSelect,
  FormDialog,
  Meter,
  MetricStrip,
  PageHeader,
  Panel,
  PersonAvatar,
  SearchField,
  SelectField,
  StatusBadge,
  type Tone,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  CLASSES,
  POSITIONS,
  TEACHERS,
  average,
  fmt,
  plural,
  subjectById,
  type Teacher,
  type TeacherStatus,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";

const TITLE = "Учителя | Амид";
const DESCRIPTION = "Учителя школы: предметы, нагрузка, классное руководство и контакты.";

export const Route = createFileRoute("/teachers")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["q", "position", "status"]),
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
  component: TeachersPage,
});

const STATUS_TONE: Record<TeacherStatus, Tone> = {
  "На работе": "success",
  "В отпуске": "neutral",
  Болеет: "warning",
};

const homeroomOf = (t: Teacher) => CLASSES.find((c) => c.teacher.id === t.id);
const years = (n: number) => `${n} ${plural(n, "год", "года", "лет")}`;

function TeachersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<Teacher | null>(null);
  const [adding, setAdding] = useState(false);

  const set = (changes: Parameters<typeof patchSearch<"q" | "position" | "status">>[1]) =>
    void navigate({
      to: ".",
      search: (prev) => patchSearch(prev, changes),
      replace: true,
      resetScroll: false,
    });

  const needle = (search.q ?? "").trim().toLowerCase();
  const found = TEACHERS.filter(
    (t) =>
      (!needle || `${t.name} ${t.patronymic}`.toLowerCase().includes(needle)) &&
      (!search.position || t.position === search.position) &&
      (!search.status || t.status === search.status),
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Учителя"
        description={`${TEACHERS.length} ${plural(TEACHERS.length, "педагог", "педагога", "педагогов")}, ${CLASSES.length} классных руководителей`}
      >
        <Button onClick={() => setAdding(true)}>
          <Plus /> Добавить учителя
        </Button>
      </PageHeader>

      <MetricStrip
        items={[
          {
            label: "На работе",
            value: TEACHERS.filter((t) => t.status === "На работе").length,
            note: `из ${TEACHERS.length} сегодня`,
            icon: UserCheck,
          },
          {
            label: "Нагрузка",
            value: `${fmt(average(TEACHERS.map((t) => t.hours)))} ч`,
            note: "в среднем за неделю",
            icon: Clock,
          },
          {
            label: "Высшая категория",
            value: TEACHERS.filter((t) => t.category === "Высшая категория").length,
            note: "стаж от 15 лет",
            icon: Award,
          },
          {
            label: "Молодые специалисты",
            value: TEACHERS.filter((t) => t.category === "Молодой специалист").length,
            note: "стаж до 5 лет",
            icon: Users,
          },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <SearchField
          value={search.q ?? ""}
          onChange={(q) => set({ q })}
          placeholder="Фамилия или имя"
          className="w-full sm:w-72"
        />
        <FilterSelect
          label="Предмет"
          allLabel="Все предметы"
          value={search.position}
          onChange={(position) => set({ position })}
          options={POSITIONS}
          className="flex-1 sm:max-w-64 sm:flex-none"
        />
        <FilterSelect
          label="Статус"
          allLabel="Любой статус"
          value={search.status}
          onChange={(status) => set({ status })}
          options={Object.keys(STATUS_TONE)}
          className="flex-1 sm:flex-none"
        />
        <p className="ml-auto hidden text-[13px] text-soft-foreground lg:block">
          Показано: {found.length}
        </p>
      </div>

      {found.length === 0 ? (
        <Panel className="overflow-hidden">
          <EmptyState
            title="Учителя не найдены"
            onReset={() => set({ q: undefined, position: undefined, status: undefined })}
          />
        </Panel>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {found.map((t) => {
            const homeroom = homeroomOf(t);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setSelected(t)}
                  className="flex h-full w-full flex-col rounded-2xl border bg-card p-5 text-left shadow-card transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary-light hover:shadow-pop focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-hidden"
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <PersonAvatar name={t.name} className="size-12 text-base" />
                    <StatusBadge tone={STATUS_TONE[t.status]}>{t.status}</StatusBadge>
                  </span>
                  <span className="mt-4 block text-base leading-snug font-semibold">{t.name}</span>
                  <span className="mt-1 block text-[13px] text-soft-foreground">{t.position}</span>
                  <span className="mt-auto block w-full pt-5">
                    <span className="mb-2 flex justify-between text-[13px]">
                      <span className="text-soft-foreground">
                        {homeroom ? `Руководитель ${homeroom.id}` : `Стаж ${years(t.experience)}`}
                      </span>
                      <span className="font-semibold tabular-nums">{t.hours} ч</span>
                    </span>
                    <Meter
                      value={t.hours}
                      max={32}
                      tone={t.hours > 27 ? "warning" : "success"}
                      label="Недельная нагрузка"
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md gap-0 p-0">
          {selected && <TeacherCard teacher={selected} />}
        </DialogContent>
      </Dialog>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Новый учитель"
        description="Данные появятся в расписании и списке педагогов."
        submitLabel="Добавить учителя"
        doneMessage="Форма учителя заполнена"
      >
        <Field label="Фамилия" placeholder="Назарова" required />
        <Field label="Имя и отчество" placeholder="Мадина Алишеровна" required />
        <SelectField label="Предмет" options={POSITIONS} />
        <SelectField
          label="Категория"
          options={["Высшая категория", "Первая категория", "Молодой специалист"]}
        />
        <Field label="Электронная почта" type="email" placeholder="name@example.com" />
        <Field label="Часов в неделю" type="number" min={1} max={36} placeholder="18" />
      </FormDialog>
    </div>
  );
}

function TeacherCard({ teacher: t }: { teacher: Teacher }) {
  const homeroom = homeroomOf(t);
  const facts = [
    ["Категория", t.category],
    ["Стаж", years(t.experience)],
    ["Нагрузка", `${t.hours} ч в неделю`],
    ["Кабинет", String(t.room)],
  ];
  return (
    <>
      <div className="paper rounded-t-2xl border-b bg-background p-6">
        <PersonAvatar name={t.name} className="size-16 text-xl ring-4 ring-card" />
        <DialogTitle className="mt-4 text-[22px] leading-tight">
          {t.name} {t.patronymic}
        </DialogTitle>
        <DialogDescription className="mt-1.5 text-soft-foreground">{t.position}</DialogDescription>
      </div>
      <div className="space-y-6 p-6">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-soft-foreground">{label}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <p className="text-[13px] text-soft-foreground">Ведёт предметы</p>
          <p className="mt-0.5 text-[15px] font-semibold">
            {t.subjectIds.map((id) => subjectById(id).name).join(", ")}
          </p>
        </div>
        <div className="space-y-2.5 rounded-2xl border p-4 text-sm">
          <p className="flex items-center gap-3">
            <Mail className="size-4 text-primary" /> {t.email}
          </p>
          <p className="flex items-center gap-3 tabular-nums">
            <Phone className="size-4 text-primary" /> {t.phone}
          </p>
        </div>
        {homeroom && (
          <Button variant="outline" className="w-full" asChild>
            <Link to="/students" search={{ cls: homeroom.id }}>
              Ученики {homeroom.id} класса
            </Link>
          </Button>
        )}
      </div>
    </>
  );
}
