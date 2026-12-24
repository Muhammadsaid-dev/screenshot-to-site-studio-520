import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, DoorOpen, Plus, Printer } from "lucide-react";
import { useState } from "react";

import {
  Field,
  FilterSelect,
  FormDialog,
  PageHeader,
  Panel,
  PersonAvatar,
  Segmented,
  SelectField,
  TONE_SOFT,
  TONE_SOLID,
  demoToast,
} from "@/components/kit";
import { AREA_TONE, SubjectIcon } from "@/components/subject";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  BELLS,
  CLASSES,
  DAYS,
  TODAY,
  classById,
  pick,
  plural,
  roomLabel,
  subjectsForGrade,
  weekFor,
  type Lesson,
} from "@/data/school";
import { patchSearch, pickSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

const TITLE = "Расписание | Амид";
const DESCRIPTION = "Расписание уроков класса на неделю: предметы, учителя и кабинеты.";

export const Route = createFileRoute("/schedule")({
  validateSearch: (raw: Record<string, unknown>) => pickSearch(raw, ["cls", "day"]),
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
  component: SchedulePage,
});

interface Picked {
  lesson: Lesson;
  day: number;
  slot: number;
}

const isNow = (day: number, slot: number) => day === TODAY.day && slot === TODAY.slot;

function SchedulePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const cls = classById(search.cls);
  const week = weekFor(cls);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [adding, setAdding] = useState(false);

  const dayIndex = DAYS.findIndex((d) => d.short === search.day);
  const day = dayIndex === -1 ? TODAY.day : dayIndex;
  const total = week.reduce((sum, d) => sum + d.length, 0);

  const set = (changes: { cls?: string | undefined; day?: string | undefined }) =>
    void navigate({
      to: ".",
      search: (prev) => patchSearch(prev, changes),
      replace: true,
      resetScroll: false,
    });

  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader
        title="Расписание"
        description={`${cls.id} класс, 21–25 декабря, ${total} ${plural(total, "урок", "урока", "уроков")} в неделю`}
      >
        <Button variant="outline" onClick={() => demoToast("Расписание готово к печати")}>
          <Printer /> Печать
        </Button>
        <Button onClick={() => setAdding(true)}>
          <Plus /> Добавить урок
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <FilterSelect
          label="Класс"
          value={cls.id}
          onChange={(id) => set({ cls: id })}
          options={CLASSES.map((c) => ({ value: c.id, label: `${c.id} класс` }))}
        />
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-soft-foreground">
          {Object.entries(AREA_TONE).map(([area, tone]) => (
            <li key={area} className="flex items-center gap-2">
              <span className={cn("size-2 rounded-full", TONE_SOLID[tone])} />
              {area}
            </li>
          ))}
        </ul>
      </div>

      {/* Wide screens: the whole week */}
      <Panel className="hidden overflow-hidden lg:block">
        <div className="grid grid-cols-[84px_repeat(5,minmax(0,1fr))]">
          <div className="border-b bg-background" />
          {DAYS.map((d, i) => (
            <div
              key={d.short}
              className={cn(
                "border-b border-l px-4 py-3.5",
                i === TODAY.day ? "bg-primary-soft" : "bg-background",
              )}
            >
              <p className="text-sm font-semibold">{d.name}</p>
              <p className="mt-0.5 text-xs text-soft-foreground">
                {i === TODAY.day ? `Сегодня, ${d.date}` : d.date}
              </p>
            </div>
          ))}
          {BELLS.map(([from, to], slot) => (
            <div key={from} className="contents">
              <div className="flex flex-col justify-center border-b px-4 text-[13px] tabular-nums">
                <span className="font-semibold">{from}</span>
                <span className="text-muted-foreground">{to}</span>
              </div>
              {week.map((lessons, d) => {
                const lesson = lessons[slot];
                return (
                  <div
                    key={d}
                    className={cn(
                      "min-h-[92px] border-b border-l p-1.5",
                      d === TODAY.day && "bg-primary-soft/40",
                      !lesson && "paper",
                    )}
                  >
                    {lesson && (
                      <LessonTile
                        lesson={lesson}
                        now={isNow(d, slot)}
                        onClick={() => setPicked({ lesson, day: d, slot })}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Panel>

      {/* Tablets and phones: one day at a time */}
      <div className="space-y-4 lg:hidden">
        <Segmented
          label="День недели"
          value={pick(DAYS, day).short}
          onChange={(value) => set({ day: value })}
          options={DAYS.map((d) => ({ value: d.short, label: d.short }))}
          className="flex w-full"
        />
        <Panel className="overflow-hidden">
          <h2 className="border-b px-4 py-3.5 font-semibold">
            {pick(DAYS, day).name}, {pick(DAYS, day).date}
          </h2>
          <ol className="divide-y">
            {(week[day] ?? []).map((lesson, slot) => {
              const bell = BELLS[slot];
              return (
                <li key={slot}>
                  <button
                    type="button"
                    onClick={() => setPicked({ lesson, day, slot })}
                    className={cn(
                      "flex w-full items-center gap-3.5 px-4 py-3.5 text-left",
                      isNow(day, slot) && "bg-primary-soft",
                    )}
                  >
                    <span className="w-11 shrink-0 text-[13px] tabular-nums">
                      <span className="block font-semibold">{bell?.[0]}</span>
                      <span className="block text-muted-foreground">{bell?.[1]}</span>
                    </span>
                    <SubjectIcon subject={lesson.subject} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium">
                        {lesson.subject.name}
                      </span>
                      <span className="block truncate text-[13px] text-soft-foreground">
                        {lesson.teacher.name}
                      </span>
                    </span>
                    <span className="shrink-0 text-[13px] text-soft-foreground">
                      {roomLabel(lesson.room)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Panel>
      </div>

      <Dialog open={picked !== null} onOpenChange={(open) => !open && setPicked(null)}>
        <DialogContent className="max-w-md gap-0 p-0">
          {picked && (
            <>
              <div className="paper rounded-t-2xl border-b bg-background p-6">
                <SubjectIcon subject={picked.lesson.subject} className="size-14 ring-4 ring-card" />
                <DialogTitle className="mt-4 text-[22px]">{picked.lesson.subject.name}</DialogTitle>
                <DialogDescription className="mt-1.5 text-soft-foreground">
                  {cls.id} класс, {pick(DAYS, picked.day).name.toLowerCase()}, {picked.slot + 1}-й урок
                </DialogDescription>
              </div>
              <div className="space-y-4 p-6 text-sm">
                <p className="flex items-center gap-3 tabular-nums">
                  <Clock className="size-5 text-primary" />
                  {pick(BELLS, picked.slot).join(" – ")}
                </p>
                <p className="flex items-center gap-3">
                  <DoorOpen className="size-5 text-primary" />
                  {roomLabel(picked.lesson.room)}
                </p>
                <div className="flex items-center gap-3 rounded-2xl border p-4">
                  <PersonAvatar name={picked.lesson.teacher.name} />
                  <div>
                    <p className="font-medium">{picked.lesson.teacher.name}</p>
                    <p className="text-[13px] text-muted-foreground">{picked.lesson.teacher.position}</p>
                  </div>
                </div>
                <Button className="w-full" asChild>
                  <Link
                    to="/gradebook"
                    search={{ cls: cls.id, subject: picked.lesson.subject.id }}
                  >
                    Открыть журнал
                  </Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Урок в расписании"
        description={`${cls.id} класс, неделя 21–25 декабря`}
        submitLabel="Добавить урок"
        doneMessage="Форма урока заполнена"
      >
        <SelectField
          label="Предмет"
          options={subjectsForGrade(cls.grade).map((s) => s.name)}
          className="sm:col-span-2"
        />
        <SelectField label="День" options={DAYS.map((d) => d.name)} />
        <SelectField label="Время" options={BELLS.map(([from, to], i) => `${i + 1}-й урок, ${from}–${to}`)} />
        <Field label="Кабинет" type="number" placeholder="204" />
        <SelectField label="Повторять" defaultValue="Каждую неделю" options={["Каждую неделю", "Только один раз"]} />
      </FormDialog>
    </div>
  );
}

function LessonTile({
  lesson,
  now,
  onClick,
}: {
  lesson: Lesson;
  now: boolean;
  onClick: () => void;
}) {
  const tone = AREA_TONE[lesson.subject.area];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-full w-full flex-col rounded-xl px-3 py-2.5 text-left transition-shadow hover:shadow-pop focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
        now ? "bg-primary text-primary-foreground shadow-card" : TONE_SOFT[tone],
      )}
    >
      <span className="line-clamp-2 text-[13px] leading-tight font-semibold">
        {lesson.subject.name}
      </span>
      <span
        className={cn(
          "mt-auto block w-full pt-1.5 text-xs leading-snug",
          now ? "text-primary-foreground" : "text-soft-foreground",
        )}
      >
        <span className="block truncate">{lesson.teacher.name}</span>
        <span className="block truncate">{now ? `Идёт, ${roomLabel(lesson.room)}` : roomLabel(lesson.room)}</span>
      </span>
    </button>
  );
}
