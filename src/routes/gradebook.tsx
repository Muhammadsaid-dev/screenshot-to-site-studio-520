import { createFileRoute } from "@tanstack/react-router";
import { Award, CircleAlert, Plus, Printer, Sigma, UserX } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";

import {
  Field,
  FilterSelect,
  FormDialog,
  MetricStrip,
  PageHeader,
  Panel,
  Score,
  SelectField,
  demoToast,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import {
  CLASSES,
  LESSON_DATES,
  average,
  classById,
  fmt,
  markFor,
  pick,
  subjectsForGrade,
  teachersForSubject,
  type Mark,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

const TITLE = "Журнал | Амид";
const DESCRIPTION = "Электронный журнал: оценки класса по урокам и средний балл за четверть.";

export const Route = createFileRoute("/gradebook")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["cls", "subject"]),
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
  component: GradebookPage,
});

const MARKS: readonly Mark[] = ["5", "4", "3", "2", "Н"];

const MARK_STYLE: Record<Mark, string> = {
  "5": "bg-primary-soft text-primary-ink",
  "4": "bg-secondary text-foreground",
  "3": "bg-warning-soft text-warning-ink",
  "2": "bg-danger-soft text-danger-ink",
  Н: "border border-dashed border-input text-soft-foreground",
};

const kindOf = (column: number): string | undefined => {
  const lesson = pick(LESSON_DATES, column);
  return "kind" in lesson ? lesson.kind : undefined;
};

function GradebookPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const cls = classById(search.cls);
  const subjects = subjectsForGrade(cls.grade);
  const subject = subjects.find((s) => s.id === search.subject) ?? pick(subjects, 0);
  const teacher = pick(teachersForSubject(subject.id), cls.index);

  const [edits, setEdits] = useState<Record<string, Mark | null>>({});
  const [active, setActive] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const anchor = useRef<HTMLButtonElement | null>(null);

  const set = (changes: { cls?: string | undefined; subject?: string | undefined }) =>
    void navigate({
      to: ".",
      search: (prev) => patchSearch(prev, changes),
      replace: true,
      resetScroll: false,
    });

  const keyOf = (studentId: string, column: number) => `${subject.id}:${studentId}:${column}`;
  const setMark = (key: string, mark: Mark | null) =>
    setEdits((prev) => ({ ...prev, [key]: mark }));

  const rows = cls.students.map((student) => {
    const marks = LESSON_DATES.map((_, i) => {
      const edited = edits[keyOf(student.id, i)];
      return edited === undefined ? markFor(student, subject.id, i) : edited;
    });
    const numbers = marks.filter((m) => m !== null && m !== "Н").map(Number);
    return { student, marks, avg: numbers.length ? average(numbers) : null };
  });

  const averages = rows.flatMap((r) => (r.avg === null ? [] : [r.avg]));
  const absences = rows.reduce((sum, r) => sum + r.marks.filter((m) => m === "Н").length, 0);
  const debts = rows.filter((r) => r.marks[9] === "Н" || r.marks[9] === null).length;
  const quality = averages.length
    ? Math.round((averages.filter((v) => v >= 3.5).length / averages.length) * 100)
    : 0;

  const onKey = (e: KeyboardEvent, key: string) => {
    const typed = e.key.toUpperCase();
    const mark = MARKS.find((m) => m === typed);
    if (mark) setMark(key, mark);
    else if (e.key === "Backspace" || e.key === "Delete") setMark(key, null);
    else return;
    e.preventDefault();
  };

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Журнал"
        description={`${subject.name}, ${cls.id} класс. Учитель: ${teacher.name}`}
      >
        <Button variant="outline" onClick={() => demoToast("Журнал готов к печати")}>
          <Printer /> Печать
        </Button>
        <Button onClick={() => setAdding(true)}>
          <Plus /> Добавить урок
        </Button>
      </PageHeader>

      <MetricStrip
        items={[
          { label: "Средний балл", value: fmt(average(averages), 2), note: "за декабрь", icon: Sigma },
          { label: "Качество", value: `${quality}%`, note: "учатся на «4» и «5»", icon: Award },
          { label: "Пропуски", value: absences, note: "уроков за период", icon: UserX },
          { label: "Без контрольной", value: debts, note: "работа 23 декабря", icon: CircleAlert },
        ]}
      />

      <Panel className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 border-b p-4">
          <FilterSelect
            label="Класс"
            value={cls.id}
            onChange={(id) => set({ cls: id })}
            options={CLASSES.map((c) => ({ value: c.id, label: `${c.id} класс` }))}
            className="flex-1 sm:flex-none"
          />
          <FilterSelect
            label="Предмет"
            value={subject.id}
            onChange={(id) => set({ subject: id })}
            options={subjects.map((s) => ({ value: s.id, label: s.name }))}
            className="flex-1 sm:min-w-52 sm:flex-none"
          />
          <p className="w-full text-[13px] text-soft-foreground lg:ml-auto lg:w-auto">
            Нажмите на клетку, чтобы поставить оценку
          </p>
        </div>

        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full min-w-[820px] border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky top-0 left-0 z-20 w-40 border-r border-b bg-background px-4 py-2.5 text-left text-[13px] font-medium text-muted-foreground sm:w-64 sm:px-5"
                >
                  Ученик
                </th>
                {LESSON_DATES.map((l, i) => {
                  const kind = kindOf(i);
                  return (
                    <th
                      key={l.date}
                      scope="col"
                      className={cn(
                        "sticky top-0 z-10 border-b px-1 py-2.5 text-center font-normal",
                        kind ? "bg-primary-soft" : "bg-background",
                      )}
                    >
                      <span className="block text-[13px] font-semibold tabular-nums">{l.date}</span>
                      <span className={cn("block text-xs", kind ? "font-medium text-primary-ink" : "text-muted-foreground")}>
                        {kind ?? l.day}
                      </span>
                    </th>
                  );
                })}
                <th
                  scope="col"
                  className="sticky top-0 right-0 z-20 w-20 border-b border-l bg-background px-3 text-center text-[13px] font-medium text-muted-foreground"
                >
                  Балл
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ student, marks, avg }, r) => (
                <tr key={student.id} className="group">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 max-w-40 border-r border-b bg-card px-4 py-1.5 text-left font-medium group-hover:bg-background sm:max-w-64 sm:px-5"
                  >
                    <span className="flex gap-3">
                      <span className="hidden w-5 shrink-0 text-right font-normal text-muted-foreground tabular-nums sm:block">
                        {r + 1}
                      </span>
                      <span className="truncate">{student.name}</span>
                    </span>
                  </th>
                  {marks.map((mark, c) => {
                    const key = keyOf(student.id, c);
                    return (
                      <td
                        key={c}
                        className={cn(
                          "border-b p-1 text-center group-hover:bg-background",
                          kindOf(c) && "bg-primary-soft/40",
                        )}
                      >
                        <button
                          type="button"
                          aria-label={`${student.name}, ${pick(LESSON_DATES, c).date}: ${mark ?? "нет оценки"}`}
                          onKeyDown={(e) => onKey(e, key)}
                          onClick={(e) => {
                            anchor.current = e.currentTarget;
                            setActive(key);
                          }}
                          className={cn(
                            "inline-flex size-9 items-center justify-center rounded-lg text-[15px] font-semibold tabular-nums transition-[background-color,box-shadow] hover:ring-2 hover:ring-primary-light focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                            mark ? MARK_STYLE[mark] : "text-input hover:bg-card",
                            active === key && "ring-2 ring-primary",
                          )}
                        >
                          {mark ?? "·"}
                        </button>
                      </td>
                    );
                  })}
                  <td className="sticky right-0 z-10 border-b border-l bg-card px-3 text-center group-hover:bg-background">
                    {avg === null ? "–" : <Score value={avg} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t px-5 py-3.5 text-[13px] text-soft-foreground">
          <span>С/р: самостоятельная</span>
          <span>К/р: контрольная</span>
          <span>Н: не был на уроке</span>
          <span className="hidden md:inline">С клавиатуры: 2–5, Н, Delete</span>
        </div>
      </Panel>

      <Popover open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <PopoverAnchor virtualRef={anchor as React.RefObject<HTMLButtonElement>} />
        <PopoverContent
          className="flex w-auto gap-1.5 p-2"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            anchor.current?.focus({ preventScroll: true });
          }}
        >
          {MARKS.map((mark) => (
            <button
              key={mark}
              type="button"
              aria-label={mark === "Н" ? "Не был" : `Оценка ${mark}`}
              onClick={() => {
                if (active) setMark(active, mark);
                setActive(null);
              }}
              className={cn(
                "flex size-10 items-center justify-center rounded-xl text-base font-semibold transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                MARK_STYLE[mark],
              )}
            >
              {mark}
            </button>
          ))}
          <Button
            variant="ghost"
            className="px-3 text-soft-foreground"
            onClick={() => {
              if (active) setMark(active, null);
              setActive(null);
            }}
          >
            Стереть
          </Button>
        </PopoverContent>
      </Popover>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Новый урок"
        description={`${subject.name}, ${cls.id} класс`}
        submitLabel="Добавить урок"
        doneMessage="Форма урока заполнена"
      >
        <Field label="Тема урока" placeholder="Квадратные уравнения" required className="sm:col-span-2" />
        <Field label="Дата" type="date" defaultValue="2026-12-25" />
        <SelectField
          label="Вид работы"
          defaultValue="Обычный урок"
          options={["Обычный урок", "Самостоятельная", "Контрольная", "Тест"]}
        />
        <Field label="Домашнее задание" placeholder="§ 14, № 212–216" className="sm:col-span-2" />
      </FormDialog>
    </div>
  );
}
