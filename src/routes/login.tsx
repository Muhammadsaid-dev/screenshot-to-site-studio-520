import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Field, Logo, PersonAvatar, TONE_SOFT, demoToast } from "@/components/kit";
import { SubjectIcon } from "@/components/subject";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BELLS, TODAY, TOTALS, classById, fmt, roomLabel, weekFor } from "@/data/school";
import { cn } from "@/lib/utils";

const TITLE = "Вход | Амид";
const DESCRIPTION = "Вход в систему управления школой «Амид» для сотрудников.";

export const Route = createFileRoute("/login")({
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
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid min-h-dvh bg-card lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <main className="flex flex-col px-6 py-7 sm:px-12 lg:px-16">
        <Logo />
        <div className="stagger mx-auto my-auto w-full max-w-[400px] py-12">
          <h1 className="text-[32px] leading-tight font-semibold tracking-tight">
            Вход в систему
          </h1>
          <p className="mt-2 text-[15px] text-soft-foreground">
            Используйте данные, которые выдала администрация школы.
          </p>
          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              void navigate({ to: "/" });
            }}
          >
            <Field
              label="Электронная почта"
              type="email"
              autoComplete="username"
              placeholder="name@example.com"
              className="[&_input]:h-12"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Пароль</Label>
                <button
                  type="button"
                  className="rounded text-[13px] font-medium text-primary-ink hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                  onClick={() => demoToast("Восстановление пароля появится в рабочей версии")}
                >
                  Забыли пароль?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Введите пароль"
                  className="h-12 pr-12"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1 right-1 text-muted-foreground"
                  aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox defaultChecked /> Запомнить меня
            </label>
            <Button type="submit" size="lg" className="w-full">
              Войти
            </Button>
          </form>
        </div>
        <p className="text-[13px] text-muted-foreground">Нет доступа? Обратитесь к завучу школы.</p>
      </main>
      <Showcase />
    </div>
  );
}

const LESSONS = (weekFor(classById("9А"))[TODAY.day] ?? []).slice(1, 5);
const PUPILS = classById("9А").students.slice(4, 9);
const MARKS = ["5", "4", "5", "4", "5", "5", "3", "4", "4", "5", "5", "4", "4", "5", "5", "5", "3", "4", "5", "4"];

function Showcase() {
  return (
    <aside
      aria-hidden
      className="paper relative m-3 hidden items-center justify-center overflow-hidden rounded-[28px] bg-primary-soft [--paper-line:color-mix(in_oklab,var(--primary)_14%,transparent)] lg:flex"
    >
      <div className="stagger relative h-[620px] w-[560px] max-w-full scale-[0.86] xl:scale-100">
        <div className="absolute top-0 left-0 w-[350px] rounded-3xl border bg-card p-6 shadow-pop">
          <p className="text-[17px] font-semibold">Четверг, 9А</p>
          <ul className="mt-3 divide-y">
            {LESSONS.map((lesson, i) => (
              <li key={i} className="flex items-center gap-3 py-3">
                <SubjectIcon subject={lesson.subject} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{lesson.subject.name}</p>
                  <p className="text-xs text-muted-foreground">{roomLabel(lesson.room)}</p>
                </div>
                <span className="text-[13px] font-semibold tabular-nums">{BELLS[i + 1]?.[0]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="absolute top-14 right-0 w-[180px] rounded-3xl bg-primary p-5 text-primary-foreground shadow-pop">
          <p className="text-sm">Сегодня в школе</p>
          <p className="mt-6 text-[40px] leading-none font-semibold tracking-tight">
            {fmt(TOTALS.attendanceToday)}%
          </p>
          <p className="mt-2 text-sm">
            {TOTALS.presentToday} из {TOTALS.students}
          </p>
        </div>

        <div className="absolute right-0 bottom-0 w-[460px] rounded-3xl border bg-card p-6 shadow-pop">
          <div className="flex items-baseline justify-between">
            <p className="text-[17px] font-semibold">Журнал, алгебра</p>
            <p className="text-[13px] text-muted-foreground">Декабрь</p>
          </div>
          <ul className="mt-4 space-y-2.5">
            {PUPILS.map((p, r) => (
              <li key={p.id} className="flex items-center gap-3">
                <PersonAvatar name={p.name} className="size-8 text-xs" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                {MARKS.slice(r * 4, r * 4 + 4).map((m, i) => (
                  <span
                    key={i}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg text-[15px] font-semibold",
                      TONE_SOFT[m === "5" ? "success" : m === "4" ? "neutral" : "warning"],
                    )}
                  >
                    {m}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
