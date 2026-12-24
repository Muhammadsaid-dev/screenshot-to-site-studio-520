import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  GraduationCap,
  HeartPulse,
  Phone,
  Plus,
  ShieldAlert,
  Trophy,
} from "lucide-react";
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
  Score,
  SearchField,
  SelectField,
  StatusBadge,
  attendanceTone,
  demoToast,
  scoreTone,
  type Tone,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CLASSES,
  STUDENTS,
  TOTALS,
  average,
  classById,
  fmt,
  markFor,
  plural,
  subjectsForGrade,
  type Student,
  type StudentStatus,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";

const TITLE = "Ученики | Амид";
const DESCRIPTION = "Список учеников школы с классами, успеваемостью и посещаемостью.";
const PAGE_SIZE = 12;

export const Route = createFileRoute("/students")({
  validateSearch: (raw: Record<string, unknown>) =>
    pickSearch(raw, ["q", "cls", "status", "page"]),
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
  component: StudentsPage,
});

const STATUS_TONE: Record<StudentStatus, Tone> = {
  Учится: "success",
  Болеет: "info",
  "Под вниманием": "warning",
};

const countStatus = (status: StudentStatus) => STUDENTS.filter((s) => s.status === status).length;

function StudentsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selected, setSelected] = useState<Student | null>(null);
  const [adding, setAdding] = useState(false);

  const set = (changes: Parameters<typeof patchSearch<"q" | "cls" | "status" | "page">>[1]) =>
    void navigate({
      to: ".",
      search: (prev) => patchSearch(prev, { page: undefined, ...changes }),
      replace: true,
      resetScroll: false,
    });

  const needle = (search.q ?? "").trim().toLowerCase();
  const found = STUDENTS.filter(
    (s) =>
      (!needle || `${s.name} ${s.patronymic} ${s.id}`.toLowerCase().includes(needle)) &&
      (!search.cls || s.classId === search.cls) &&
      (!search.status || s.status === search.status),
  );
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(search.page)) || 1));
  const rows = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Ученики"
        description={`${TOTALS.students} ${plural(TOTALS.students, "ученик", "ученика", "учеников")} в ${TOTALS.classes} классах`}
      >
        <Button variant="outline" onClick={() => demoToast("Список готов к выгрузке")}>
          <Download /> Экспорт
        </Button>
        <Button onClick={() => setAdding(true)}>
          <Plus /> Добавить ученика
        </Button>
      </PageHeader>

      <MetricStrip
        items={[
          { label: "Учатся", value: countStatus("Учится"), note: "без замечаний", icon: GraduationCap },
          { label: "Отличники", value: TOTALS.distribution.five, note: "балл от 4,5", icon: Trophy },
          { label: "Болеют", value: countStatus("Болеет"), note: "на сегодня", icon: HeartPulse },
          {
            label: "Под вниманием",
            value: countStatus("Под вниманием"),
            note: "низкий балл или пропуски",
            icon: ShieldAlert,
          },
        ]}
      />

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap gap-2.5 border-b p-4">
          <SearchField
            value={search.q ?? ""}
            onChange={(q) => set({ q })}
            placeholder="Фамилия или номер"
            className="w-full sm:w-72"
          />
          <FilterSelect
            label="Класс"
            allLabel="Все классы"
            value={search.cls}
            onChange={(cls) => set({ cls })}
            options={CLASSES.map((c) => c.id)}
            className="flex-1 sm:flex-none"
          />
          <FilterSelect
            label="Статус"
            allLabel="Любой статус"
            value={search.status}
            onChange={(status) => set({ status })}
            options={Object.keys(STATUS_TONE)}
            className="flex-1 sm:flex-none"
          />
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="Ученики не найдены"
            onReset={() => set({ q: undefined, cls: undefined, status: undefined })}
          />
        ) : (
          <>
            <Table className="hidden md:table">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Ученик</TableHead>
                  <TableHead>Класс</TableHead>
                  <TableHead>Средний балл</TableHead>
                  <TableHead>Посещаемость</TableHead>
                  <TableHead className="hidden xl:table-cell">Родитель</TableHead>
                  <TableHead className="pr-5">Статус</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => (
                  <TableRow
                    key={s.id}
                    className="cursor-pointer hover:bg-background"
                    onClick={() => setSelected(s)}
                  >
                    <TableCell className="py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <PersonAvatar name={s.name} />
                        <div>
                          <button
                            type="button"
                            className="rounded font-medium hover:text-primary-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                          >
                            {s.name}
                          </button>
                          <p className="text-xs text-muted-foreground tabular-nums">№ {s.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">{s.classId}</TableCell>
                    <TableCell>
                      <Score value={s.avg} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Meter
                          value={s.attendance}
                          tone={attendanceTone(s.attendance)}
                          label="Посещаемость"
                          className="w-20"
                        />
                        <span className="tabular-nums">{s.attendance}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <p>{s.parent}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">{s.parentPhone}</p>
                    </TableCell>
                    <TableCell className="pr-5">
                      <StatusBadge tone={STATUS_TONE[s.status]}>{s.status}</StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <ul className="divide-y md:hidden">
              {rows.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(s)}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-secondary"
                  >
                    <PersonAvatar name={s.name} className="size-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{s.name}</span>
                      <span className="mt-0.5 block text-[13px] text-muted-foreground">
                        {s.classId}, посещаемость {s.attendance}%
                      </span>
                    </span>
                    <Score value={s.avg} />
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
              <p className="text-[13px] text-soft-foreground tabular-nums">
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(found.length, page * PAGE_SIZE)} из{" "}
                {found.length}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Предыдущая страница"
                  disabled={page === 1}
                  onClick={() => set({ page: String(page - 1) })}
                >
                  <ChevronLeft />
                </Button>
                <span className="px-2 text-[13px] tabular-nums">
                  {page} / {pages}
                </span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Следующая страница"
                  disabled={page === pages}
                  onClick={() => set({ page: String(page + 1) })}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </>
        )}
      </Panel>

      <StudentSheet student={selected} onClose={() => setSelected(null)} />

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Новый ученик"
        description="Заполните данные, чтобы зачислить ученика в класс."
        submitLabel="Добавить ученика"
        doneMessage="Форма ученика заполнена"
      >
        <Field label="Фамилия" placeholder="Рахимов" required />
        <Field label="Имя" placeholder="Тимур" required />
        <Field label="Дата рождения" type="date" />
        <SelectField label="Класс" options={CLASSES.map((c) => c.id)} />
        <Field label="Родитель" placeholder="Фамилия и имя" />
        <Field label="Телефон родителя" type="tel" placeholder="+000 00 000-00-00" />
        <Field
          label="Адрес"
          placeholder="Город, улица, дом, квартира"
          className="sm:col-span-2"
        />
      </FormDialog>
    </div>
  );
}

function StudentSheet({ student, onClose }: { student: Student | null; onClose: () => void }) {
  return (
    <Sheet open={student !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-[460px]">
        {student && <StudentProfile student={student} />}
      </SheetContent>
    </Sheet>
  );
}

function StudentProfile({ student: s }: { student: Student }) {
  const cls = classById(s.classId);
  const grades = subjectsForGrade(cls.grade).map((subject) => {
    const marks = Array.from({ length: 10 }, (_, i) => markFor(s, subject.id, i))
      .filter((m) => m !== null && m !== "Н")
      .map(Number);
    return { subject, marks, avg: marks.length ? average(marks) : s.avg };
  });
  return (
    <>
      <div className="paper border-b bg-background px-6 pt-10 pb-6">
        <PersonAvatar name={s.name} className="size-16 text-xl ring-4 ring-card" />
        <SheetTitle className="mt-4 text-[22px] tracking-tight">{s.name}</SheetTitle>
        <SheetDescription className="mt-0.5 text-soft-foreground">
          {s.patronymic}, {s.classId} класс, № {s.id}
        </SheetDescription>
        <div className="mt-3">
          <StatusBadge tone={STATUS_TONE[s.status]}>{s.status}</StatusBadge>
        </div>
      </div>
      <div className="space-y-7 p-6">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-[13px] text-soft-foreground">Средний балл</dt>
            <dd className="mt-1 text-[28px] leading-none font-semibold tabular-nums">
              {fmt(s.avg, 2)}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-soft-foreground">Посещаемость</dt>
            <dd className="mt-1 text-[28px] leading-none font-semibold tabular-nums">
              {s.attendance}%
            </dd>
          </div>
        </dl>

        <section>
          <h3 className="font-semibold">Оценки за декабрь</h3>
          <ul className="mt-3 space-y-3">
            {grades.map(({ subject, avg }) => (
              <li key={subject.id} className="grid grid-cols-[minmax(0,1fr)_110px_44px] items-center gap-3 text-sm">
                <span className="truncate">{subject.name}</span>
                <Meter value={avg} max={5} tone={scoreTone(avg) === "neutral" ? "success" : scoreTone(avg)} label={subject.name} />
                <span className="text-right font-semibold tabular-nums">{fmt(avg, 2)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="font-semibold">Контакты</h3>
          <div className="mt-3 flex items-center gap-3 rounded-2xl border p-4">
            <PersonAvatar name={s.parent} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{s.parent}</p>
              <p className="text-[13px] text-muted-foreground tabular-nums">{s.parentPhone}</p>
            </div>
            <Phone className="size-4 text-primary" />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-[13px] text-soft-foreground">Дата рождения</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{s.birth}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-soft-foreground">Классный руководитель</dt>
              <dd className="mt-0.5 font-medium">{cls.teacher.name}</dd>
            </div>
          </dl>
        </section>

        <Button className="w-full" asChild>
          <Link to="/gradebook" search={{ cls: s.classId }}>
            Открыть журнал класса
          </Link>
        </Button>
      </div>
    </>
  );
}
