import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Shapes,
  Users,
} from "lucide-react";

export const NAV = [
  {
    title: "Обзор",
    items: [{ to: "/", label: "Главная", icon: LayoutDashboard }],
  },
  {
    title: "Школа",
    items: [
      { to: "/students", label: "Ученики", icon: GraduationCap },
      { to: "/teachers", label: "Учителя", icon: Users },
      { to: "/classes", label: "Классы", icon: Shapes },
      { to: "/subjects", label: "Предметы", icon: BookOpen },
    ],
  },
  {
    title: "Учебный процесс",
    items: [
      { to: "/gradebook", label: "Журнал", icon: NotebookPen },
      { to: "/attendance", label: "Посещаемость", icon: ClipboardCheck },
      { to: "/schedule", label: "Расписание", icon: CalendarDays },
    ],
  },
  {
    title: "Управление",
    items: [
      { to: "/reports", label: "Отчёты", icon: ChartNoAxesColumn },
      { to: "/settings", label: "Настройки", icon: Settings },
    ],
  },
] as const;

export const NAV_ITEMS = NAV.flatMap((group) => [...group.items]);
