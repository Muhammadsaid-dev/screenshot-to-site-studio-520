import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, NotebookPen } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AXIS,
  ChartTip,
  Meter,
  Panel,
  PanelHeader,
  PersonAvatar,
  Score,
  Segmented,
  StatusBadge,
  TONE_SOFT,
} from "@/components/kit";
import { SubjectIcon } from "@/components/subject";
import { Button } from "@/components/ui/button";
import {
  ATTENDANCE_TREND,
  BELLS,
  CLASSES,
  CURRENT_USER,
  EVENTS,
  PARALLELS,
  STUDENTS,
  TEACHERS,
  TODAY,
  TOTALS,
  classById,
  fmt,
  plural,
  roomLabel,
  weekFor,
} from "@/data/school";
import { cn } from "@/lib/utils";

const TITLE = "Главная | Амид";
const DESCRIPTION = "Сводка школы за день: посещаемость, успеваемость, уроки и события.";

export const Route = createFileRoute("/")({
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
  component: Dashboard,
});

function Dashboard() {
  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[15px] text-soft-foreground">{TODAY.label}</p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-tight sm:text-[34px]">
            Доброе утро, {CURRENT_USER.first}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link to="/schedule">
              <CalendarDays /> Расписание
            </Link>
          </Button>
          <Button asChild>
            <Link to="/gradebook">
              <NotebookPen /> Открыть журнал
            </Link>
          </Button>
        </div>
      </div>

      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5">
        <StudentsCard />
        <AttendanceCard />
        <GradesCard />
        <TeachersCard />
      </div>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <AttendanceChart />
        <NowPanel />
      </div>
      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <ParallelsChart />
        <GradesDonut />
      </div>
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3 lg:gap-6">
        <TopClasses />
        <Attention />
        <Events />
      </div>
    </div>
  );
}

/* ---------- stat cards ---------- */

const cardLink =
  "group flex min-h-[176px] flex-col rounded-2xl border bg-card p-5 shadow-card transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary-light hover:shadow-pop focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-hidden";

function CardTop({ label }: { label: string }) {
  return (
    <span className="flex items-center justify-between text-sm text-soft-foreground">
      {label}
      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </span>
  );
}

const bigNumber = "mt-2 block text-[38px] leading-none font-semibold tracking-tight tabular-nums";

function StudentsCard() {
  const sizes = PARALLELS.map((p) => p.count);
  const max = Math.max(...sizes);
  return (
    <Link to="/students" className={cardLink}>
      <CardTop label="Ученики" />
      <span className={bigNumber}>{TOTALS.students}</span>
      <span className="mt-auto flex h-11 items-end gap-1" aria-hidden>
        {sizes.map((n, i) => (
          <span
            key={i}
            className={cn("flex-1 rounded-t-[4px]", i % 2 ? "bg-primary-light" : "bg-primary")}
            style={{ height: `${(n / max) * 100}%` }}
          />
        ))}
      </span>
      <span className="mt-2 text-[13px] text-soft-foreground">
        {TOTALS.classes} {plural(TOTALS.classes, "класс", "класса", "классов")}, с 1-го по 11-й
      </span>
    </Link>
  );
}

function AttendanceCard() {
  const value = TOTALS.attendanceToday;
  const r = 42;
  const len = 2 * Math.PI * r;
  return (
    <Link to="/attendance" className={cardLink}>
      <CardTop label="Сегодня в школе" />
      <span className="mt-1 flex flex-1 items-center justify-between gap-3">
        <span>
          <span className={bigNumber}>{TOTALS.presentToday}</span>
          <span className="mt-3 block text-[13px] text-soft-foreground">
            Отсутствуют {TOTALS.students - TOTALS.presentToday}{" "}
            {plural(TOTALS.students - TOTALS.presentToday, "ученик", "ученика", "учеников")}
          </span>
        </span>
        <span className="relative size-[104px] shrink-0">
          <svg viewBox="0 0 104 104" className="-rotate-90" aria-hidden>
            <circle cx="52" cy="52" r={r} fill="none" strokeWidth="11" className="stroke-secondary" />
            <circle
              cx="52"
              cy="52"
              r={r}
              fill="none"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={`${(value / 100) * len} ${len}`}
              className="stroke-primary"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-lg font-semibold tabular-nums">
            {fmt(value)}%
          </span>
        </span>
      </span>
    </Link>
  );
}

const DISTRIBUTION = [
  { name: "Отлично", mark: 5, value: TOTALS.distribution.five, color: "var(--primary)" },
  { name: "Хорошо", mark: 4, value: TOTALS.distribution.four, color: "var(--primary-light)" },
  {
    name: "Удовлетворительно",
    mark: 3,
    value: TOTALS.distribution.three + TOTALS.distribution.two,
    color: "var(--warning)",
  },
] as const;

const QUALITY = Math.round(
  ((TOTALS.distribution.five + TOTALS.distribution.four) / TOTALS.students) * 100,
);

function GradesCard() {
  return (
    <Link to="/reports" className={cardLink}>
      <CardTop label="Средний балл" />
      <span className={bigNumber}>{fmt(TOTALS.avg, 2)}</span>
      <span className="mt-auto flex h-3 gap-1" aria-hidden>
        {DISTRIBUTION.map((d) => (
          <span
            key={d.mark}
            className="rounded-full"
            style={{ flexGrow: d.value, flexBasis: 0, background: d.color }}
          />
        ))}
      </span>
      <span className="mt-3 text-[13px] text-soft-foreground">
        {QUALITY}% учатся на «4» и «5»
      </span>
    </Link>
  );
}

function TeachersCard() {
  const away = TEACHERS.filter((t) => t.status !== "На работе").length;
  return (
    <Link to="/teachers" className={cardLink}>
      <CardTop label="Учителя" />
      <span className={bigNumber}>{TOTALS.teachers}</span>
      <span className="mt-auto flex -space-x-2.5">
        {TEACHERS.slice(6, 12).map((t) => (
          <PersonAvatar key={t.id} name={t.name} className="ring-2 ring-card" />
        ))}
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background ring-2 ring-card">
          +{TEACHERS.length - 6}
        </span>
      </span>
      <span className="mt-3 text-[13px] text-soft-foreground">
        {TOTALS.teachers - away} на работе, {away} отсутствуют
      </span>
    </Link>
  );
}

/* ---------- attendance ---------- */

type Period = keyof typeof ATTENDANCE_TREND;

function AttendanceChart() {
  const [period, setPeriod] = useState<Period>("weeks");
  const data = ATTENDANCE_TREND[period].map(([label, now, before]) => ({ label, now, before }));
  return (
    <Panel className="lg:col-span-7 xl:col-span-8">
      <PanelHeader title="Посещаемость" hint="Доля учеников на уроках, %">
        <Segmented
          label="Период"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "weeks", label: "2 недели" },
            { value: "quarter", label: "Четверть" },
            { value: "year", label: "Год" },
          ]}
        />
      </PanelHeader>
      <div className="mt-5 h-[290px] pr-5 pl-1 sm:pr-6">
        <ResponsiveContainer>
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="attendance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" {...AXIS} dy={8} minTickGap={16} />
            <YAxis domain={[88, 100]} ticks={[88, 91, 94, 97, 100]} width={44} {...AXIS} />
            <Tooltip content={<ChartTip unit="%" />} cursor={{ stroke: "var(--primary-light)" }} />
            <Area
              type="monotone"
              dataKey="before"
              name="Год назад"
              stroke="var(--muted-foreground)"
              strokeDasharray="4 5"
              strokeWidth={1.5}
              fill="none"
            />
            <Area
              type="monotone"
              dataKey="now"
              name="Сейчас"
              stroke="var(--primary)"
              strokeWidth={2.75}
              fill="url(#attendance)"
              activeDot={{ r: 5, strokeWidth: 3, stroke: "var(--card)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-5 px-6 pt-4 pb-5 text-[13px] text-soft-foreground">
        <span className="flex items-center gap-2">
          <span className="h-[3px] w-5 rounded-full bg-primary" /> 2026/27
        </span>
        <span className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-dashed border-muted-foreground" /> 2025/26
        </span>
      </div>
    </Panel>
  );
}

/* ---------- current lesson ---------- */

const NOW_CLASSES = ["5А", "7Б", "9А", "11Б"].flatMap((id) => {
  const cls = classById(id);
  const lesson = weekFor(cls)[TODAY.day]?.[TODAY.slot];
  return lesson ? [{ cls, lesson }] : [];
});

function NowPanel() {
  const [from, to] = BELLS[TODAY.slot];
  return (
    <Panel className="flex flex-col overflow-hidden lg:col-span-5 xl:col-span-4">
      <div className="paper border-b bg-primary-soft p-5 [--paper-line:color-mix(in_oklab,var(--primary)_13%,transparent)] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight">Идёт {TODAY.slot + 1}-й урок</h2>
            <p className="mt-1 text-[13px] text-soft-foreground tabular-nums">
              {from}–{to}
            </p>
          </div>
          <p className="text-right">
            <span className="block text-[32px] leading-none font-semibold tracking-tight tabular-nums">
              25 мин
            </span>
            <span className="mt-1 block text-[13px] text-soft-foreground">до звонка</span>
          </p>
        </div>
        <div className="mt-5 flex gap-1.5" aria-hidden>
          {BELLS.map(([start], i) => (
            <span key={start} className="h-2 flex-1 overflow-hidden rounded-full bg-card">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: i < TODAY.slot ? "100%" : i === TODAY.slot ? "44%" : "0%" }}
              />
            </span>
          ))}
        </div>
      </div>
      <ul className="flex-1 divide-y px-5 sm:px-6">
        {NOW_CLASSES.map(({ cls, lesson }) => (
          <li key={cls.id} className="flex items-center gap-3 py-3">
            <SubjectIcon subject={lesson.subject} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{lesson.subject.name}</p>
              <p className="truncate text-[13px] text-muted-foreground">{lesson.teacher.name}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold">{cls.id}</p>
              <p className="text-[13px] text-muted-foreground">{roomLabel(lesson.room)}</p>
            </div>
          </li>
        ))}
      </ul>
      <Button variant="ghost" className="m-3 mt-0 text-primary-ink" asChild>
        <Link to="/schedule">
          Всё расписание <ArrowRight />
        </Link>
      </Button>
    </Panel>
  );
}

/* ---------- performance ---------- */

function ParallelsChart() {
  const best = Math.max(...PARALLELS.map((p) => p.avg));
  return (
    <Panel className="lg:col-span-7 xl:col-span-8">
      <PanelHeader title="Успеваемость по параллелям" hint="Средний балл за 2-ю четверть" />
      <div className="mt-4 h-[270px] px-3 pb-5 sm:px-5">
        <ResponsiveContainer>
          <BarChart data={PARALLELS} margin={{ top: 22, right: 4, left: 4, bottom: 0 }}>
            <XAxis dataKey="grade" {...AXIS} dy={6} interval={0} />
            <YAxis hide domain={[2.5, 5]} />
            <Tooltip
              content={<ChartTip digits={2} />}
              cursor={{ fill: "var(--secondary)", radius: 10 }}
              labelFormatter={(v) => `${v} классы`}
            />
            <Bar dataKey="avg" name="Средний балл" radius={10} maxBarSize={52}>
              {PARALLELS.map((p) => (
                <Cell key={p.grade} fill={p.avg === best ? "var(--primary)" : "var(--primary-light)"} />
              ))}
              <LabelList
                dataKey="avg"
                position="top"
                formatter={(v: number) => fmt(v, 1)}
                style={{ fontSize: 12, fontWeight: 600, fill: "var(--foreground)" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

function GradesDonut() {
  return (
    <Panel className="flex flex-col lg:col-span-5 xl:col-span-4">
      <PanelHeader title="Итоги учеников" hint="По среднему баллу за четверть" />
      <div className="relative mx-auto mt-3 size-[176px]">
        <PieChart width={176} height={176}>
          <Pie
            data={[...DISTRIBUTION]}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={84}
            paddingAngle={3}
            cornerRadius={7}
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            {DISTRIBUTION.map((d) => (
              <Cell key={d.mark} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[30px] leading-none font-semibold tracking-tight">{QUALITY}%</span>
          <span className="mt-1.5 text-xs text-soft-foreground">качество</span>
        </div>
      </div>
      <ul className="mt-auto space-y-2.5 px-6 pt-4 pb-5">
        {DISTRIBUTION.map((d) => (
          <li key={d.mark} className="flex items-center gap-2.5 text-sm">
            <span className="size-2.5 rounded-full" style={{ background: d.color }} />
            <span className="text-soft-foreground">{d.name}</span>
            <span className="ml-auto font-semibold tabular-nums">{d.value}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ---------- lists ---------- */

const TOP = [...CLASSES].sort((a, b) => b.avg - a.avg).slice(0, 5);
const RISK = [...STUDENTS]
  .sort((a, b) => a.avg * 14 + a.attendance * 0.6 - (b.avg * 14 + b.attendance * 0.6))
  .slice(0, 5);

function TopClasses() {
  return (
    <Panel>
      <PanelHeader title="Лучшие классы" hint="Средний балл и посещаемость">
        <Button variant="link" size="sm" className="px-0" asChild>
          <Link to="/classes">Все классы</Link>
        </Button>
      </PanelHeader>
      <ol className="px-5 pt-2 pb-3 sm:px-6">
        {TOP.map((c, i) => (
          <li key={c.id} className="flex items-center gap-3 border-b py-3 last:border-0">
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-xl text-sm font-bold",
                i === 0 ? "bg-primary text-primary-foreground" : "bg-primary-soft",
              )}
            >
              {c.id}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{c.teacher.name}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <Meter value={c.attendance} label={`Посещаемость ${c.id}`} className="w-24" />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {Math.round(c.attendance)}%
                </span>
              </div>
            </div>
            <Score value={c.avg} />
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Attention() {
  return (
    <Panel>
      <PanelHeader title="Требуют внимания" hint="Низкий балл или много пропусков">
        <Button variant="link" size="sm" className="px-0" asChild>
          <Link to="/students" search={{ status: "Под вниманием" }}>
            Весь список
          </Link>
        </Button>
      </PanelHeader>
      <ul className="px-5 pt-2 pb-3 sm:px-6">
        {RISK.map((s) => (
          <li key={s.id} className="flex items-center gap-3 border-b py-3 last:border-0">
            <PersonAvatar name={s.name} className="size-10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{s.name}</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {s.classId}, балл {fmt(s.avg, 2)}
              </p>
            </div>
            <StatusBadge tone={s.attendance < 80 ? "danger" : "warning"}>
              {s.attendance < 90 ? `Посещ. ${s.attendance}%` : "Низкий балл"}
            </StatusBadge>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Events() {
  return (
    <Panel className="lg:col-span-2 xl:col-span-1">
      <PanelHeader title="Ближайшие события" hint="Декабрь и январь" />
      <ul className="grid gap-x-6 px-5 pt-3 pb-4 sm:px-6 lg:grid-cols-2 xl:grid-cols-1">
        {EVENTS.map((e) => (
          <li key={e.title} className="flex items-center gap-4 py-2.5">
            <span
              className={cn(
                "flex size-[52px] shrink-0 flex-col items-center justify-center rounded-2xl leading-none",
                TONE_SOFT[e.tone],
              )}
            >
              <span className="text-lg font-semibold">{e.day}</span>
              <span className="mt-0.5 text-xs">{e.month}</span>
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium">{e.title}</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">{e.meta}</p>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
