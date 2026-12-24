import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  CalendarCheck2,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Sigma,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AXIS,
  ChartTip,
  Field,
  FilterSelect,
  FormDialog,
  Meter,
  MetricStrip,
  PageHeader,
  Panel,
  PanelHeader,
  SelectField,
  demoToast,
  scoreTone,
} from "@/components/kit";
import { Button } from "@/components/ui/button";
import { PARALLELS, SUBJECTS, TOTALS, average, fmt } from "@/data/school";

const TITLE = "Отчёты | Амид";
const DESCRIPTION = "Успеваемость, качество знаний и готовые отчёты школы.";

export const Route = createFileRoute("/reports")({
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
  component: ReportsPage,
});

const level = (from: number, to: number) =>
  average(PARALLELS.filter((p) => p.grade >= from && p.grade <= to).map((p) => p.avg));

const HISTORY = [
  { label: "1 ч. 25/26", d: [-0.11, -0.16, -0.2] },
  { label: "2 ч. 25/26", d: [-0.14, -0.1, -0.15] },
  { label: "3 ч. 25/26", d: [-0.06, -0.12, -0.09] },
  { label: "4 ч. 25/26", d: [-0.01, -0.04, -0.12] },
  { label: "1 ч. 26/27", d: [-0.05, -0.07, -0.04] },
  { label: "2 ч. 26/27", d: [0, 0, 0] },
].map(({ label, d }) => ({
  label,
  primary: Number((level(1, 4) + (d[0] ?? 0)).toFixed(2)),
  middle: Number((level(5, 9) + (d[1] ?? 0)).toFixed(2)),
  senior: Number((level(10, 11) + (d[2] ?? 0)).toFixed(2)),
}));

const LINES = [
  { key: "primary", name: "1–4 классы", color: "var(--primary)" },
  { key: "middle", name: "5–9 классы", color: "var(--foreground)" },
  { key: "senior", name: "10–11 классы", color: "var(--warning)" },
] as const;

const SHARES = [
  { key: "five", name: "Отлично", color: "var(--primary)" },
  { key: "four", name: "Хорошо", color: "var(--primary-light)" },
  { key: "three", name: "Удовлетворительно", color: "var(--warning)" },
] as const;

const FILES = [
  { title: "Успеваемость за 2-ю четверть", meta: "Все классы, 24 декабря", type: "PDF", size: "2,4 МБ" },
  { title: "Посещаемость, 14–18 декабря", meta: "Все классы, 21 декабря", type: "XLSX", size: "860 КБ" },
  { title: "Нагрузка учителей", meta: "Декабрь, 18 декабря", type: "XLSX", size: "420 КБ" },
  { title: "Сводка для педсовета", meta: "1-е полугодие, 17 декабря", type: "PDF", size: "3,1 МБ" },
] as const;

const RANKED = [...SUBJECTS].sort((a, b) => a.avg - b.avg).slice(0, 7);

function ReportsPage() {
  const [quarter, setQuarter] = useState<string | undefined>("2-я четверть");
  const [creating, setCreating] = useState(false);
  const quality = Math.round(
    ((TOTALS.distribution.five + TOTALS.distribution.four) / TOTALS.students) * 100,
  );
  return (
    <div className="space-y-5 lg:space-y-6">
      <PageHeader title="Отчёты" description="Успеваемость и посещаемость, 2026/27 учебный год">
        <FilterSelect
          label="Период"
          value={quarter}
          onChange={setQuarter}
          options={["2-я четверть"]}
          className="min-w-40"
        />
        <Button onClick={() => setCreating(true)}>
          <Plus /> Создать отчёт
        </Button>
      </PageHeader>

      <MetricStrip
        items={[
          { label: "Средний балл", value: fmt(TOTALS.avg, 2), note: "+0,05 к 1-й четверти", icon: Sigma },
          { label: "Качество знаний", value: `${quality}%`, note: "учатся на «4» и «5»", icon: Award },
          { label: "Посещаемость", value: "93,8%", note: "за четверть", icon: CalendarCheck2 },
          { label: "Отличники", value: TOTALS.distribution.five, note: `из ${TOTALS.students} учеников`, icon: Users },
        ]}
      />

      <Panel>
        <PanelHeader title="Динамика среднего балла" hint="По четвертям, с прошлого учебного года">
          <Legend items={LINES} />
        </PanelHeader>
        <div className="mt-5 h-[300px] pr-6 pb-5 pl-1">
          <ResponsiveContainer>
            <LineChart data={HISTORY} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" {...AXIS} dy={8} padding={{ left: 16, right: 16 }} minTickGap={12} />
              <YAxis
                domain={[3.4, 4.8]}
                ticks={[3.4, 3.8, 4.2, 4.6]}
                width={46}
                tickFormatter={(v: number) => fmt(v)}
                {...AXIS}
              />
              <Tooltip content={<ChartTip digits={2} />} cursor={{ stroke: "var(--border)" }} />
              {LINES.map((l) => (
                <Line
                  key={l.key}
                  type="monotone"
                  dataKey={l.key}
                  name={l.name}
                  stroke={l.color}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "var(--card)", strokeWidth: 2.5 }}
                  activeDot={{ r: 6 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <Panel className="lg:col-span-7">
          <PanelHeader title="Качество знаний" hint="Доля учеников по параллелям, %" />
          <div className="px-5 pt-3 sm:px-6">
            <Legend items={SHARES} />
          </div>
          <div className="mt-4 h-[300px] px-3 pb-5">
            <ResponsiveContainer>
              <BarChart data={PARALLELS} stackOffset="expand" margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                <XAxis dataKey="grade" {...AXIS} dy={6} interval={0} />
                <YAxis hide />
                <Tooltip
                  content={<ChartTip unit="%" digits={0} />}
                  cursor={{ fill: "var(--secondary)" }}
                  labelFormatter={(v) => `${v} классы`}
                />
                {SHARES.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.name}
                    stackId="share"
                    fill={s.color}
                    stroke="var(--card)"
                    strokeWidth={2}
                    radius={6}
                    maxBarSize={44}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel className="pb-5 lg:col-span-5">
          <PanelHeader title="Сложные предметы" hint="Самый низкий средний балл" />
          <ul className="mt-5 space-y-[18px] px-5 sm:px-6">
            {RANKED.map((s) => (
              <li key={s.id}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="font-semibold tabular-nums">{fmt(s.avg, 2)}</span>
                </div>
                <Meter
                  value={s.avg}
                  max={5}
                  label={s.name}
                  tone={s.avg < 3.9 || scoreTone(s.avg) === "warning" ? "warning" : "success"}
                  className="h-2"
                />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="pb-2">
        <PanelHeader title="Готовые отчёты" hint="Последние сформированные файлы" />
        <ul className="mt-3 divide-y px-5 sm:px-6">
          {FILES.map((f) => {
            const Icon = f.type === "PDF" ? FileText : FileSpreadsheet;
            return (
              <li key={f.title} className="flex items-center gap-4 py-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                  <Icon className="size-5 text-primary" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{f.title}</p>
                  <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{f.meta}</p>
                </div>
                <span className="hidden text-[13px] text-soft-foreground tabular-nums sm:block">
                  {f.type}, {f.size}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Скачать: ${f.title}`}
                  onClick={() => demoToast("Скачивание появится в рабочей версии")}
                >
                  <Download />
                </Button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <FormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Новый отчёт"
        description="Выберите данные и период."
        submitLabel="Создать отчёт"
        doneMessage="Параметры отчёта выбраны"
      >
        <Field label="Название" placeholder="Итоги четверти, 9 классы" required className="sm:col-span-2" />
        <SelectField
          label="Что включить"
          defaultValue="Успеваемость"
          options={["Успеваемость", "Посещаемость", "Нагрузка учителей", "Сводный отчёт"]}
        />
        <SelectField label="Формат" defaultValue="PDF" options={["PDF", "XLSX"]} />
        <Field label="С даты" type="date" defaultValue="2026-11-09" />
        <Field label="По дату" type="date" defaultValue="2026-12-25" />
      </FormDialog>
    </div>
  );
}

function Legend({ items }: { items: readonly { key: string; name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-soft-foreground">
      {items.map((i) => (
        <li key={i.key} className="flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ background: i.color }} />
          {i.name}
        </li>
      ))}
    </ul>
  );
}
