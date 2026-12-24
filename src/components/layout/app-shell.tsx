import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Logo, LogoMark, PersonAvatar } from "@/components/kit";
import { NAV, NAV_ITEMS } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { BRAND, CURRENT_USER, NOTIFICATIONS, STUDENTS, TEACHERS } from "@/data/school";
import { cn } from "@/lib/utils";

/** `rail` hides labels: always between md and xl, and on wide screens when collapsed. */
function NavList({
  mode,
  onNavigate,
}: {
  mode: "auto" | "rail" | "full";
  onNavigate?: () => void;
}) {
  const text = mode === "full" ? "" : mode === "rail" ? "sr-only" : "sr-only xl:not-sr-only";
  return (
    <nav aria-label="Разделы" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV.map((group) => (
        <div key={group.title}>
          <p className={cn("mb-1.5 px-3 text-xs text-muted-foreground", text)}>
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  title={label}
                  onClick={() => onNavigate?.()}
                  activeOptions={{ exact: to === "/", includeSearch: false }}
                  className={cn(
                    "group flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] text-soft-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden data-[status=active]:bg-primary-soft data-[status=active]:font-semibold data-[status=active]:text-foreground",
                    mode === "auto" && "justify-center xl:justify-start",
                    mode === "rail" && "justify-center",
                  )}
                >
                  <Icon className="size-5 shrink-0 transition-colors group-data-[status=active]:text-primary" />
                  <span className={text}>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function QuarterCard() {
  return (
    <div className="paper relative overflow-hidden rounded-2xl border bg-card p-4">
      <p className="text-[13px] font-semibold">{BRAND.quarter}</p>
      <p className="mt-0.5 text-xs text-soft-foreground">Завершается завтра, 25 декабря</p>
      <div className="mt-3 flex gap-1" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < 6 ? "bg-primary" : "bg-primary-light")} />
        ))}
      </div>
      <p className="mt-2 text-xs text-soft-foreground">Идёт 7-я неделя из 7</p>
    </div>
  );
}

function GlobalSearch({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const match = (s: string) => s.toLowerCase().includes(needle);
  const students = needle.length > 1 ? STUDENTS.filter((s) => match(s.name)).slice(0, 6) : [];
  const teachers = needle.length > 1 ? TEACHERS.filter((t) => match(t.name)).slice(0, 4) : [];
  const close = () => {
    setOpen(false);
    setQuery("");
  };
  return (
    <CommandDialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Фамилия ученика, учителя или раздел"
      />
      <CommandList>
        <CommandEmpty>Ничего не найдено. Попробуйте другую фамилию.</CommandEmpty>
        {students.length > 0 && (
          <CommandGroup heading="Ученики">
            {students.map((s) => (
              <CommandItem
                key={s.id}
                value={`${s.name} ${s.id}`}
                onSelect={() => {
                  close();
                  void navigate({ to: "/students", search: { q: s.name, cls: s.classId } });
                }}
              >
                <PersonAvatar name={s.name} className="size-8 text-xs" />
                {s.name}
                <span className="ml-auto text-muted-foreground">{s.classId}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {teachers.length > 0 && (
          <CommandGroup heading="Учителя">
            {teachers.map((t) => (
              <CommandItem
                key={t.id}
                value={`${t.name} ${t.id}`}
                onSelect={() => {
                  close();
                  void navigate({ to: "/teachers", search: { q: t.name } });
                }}
              >
                <PersonAvatar name={t.name} className="size-8 text-xs" />
                {t.name}
                <span className="ml-auto text-muted-foreground">{t.position}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading="Разделы">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <CommandItem
              key={to}
              value={label}
              onSelect={() => {
                close();
                void navigate({ to });
              }}
            >
              <Icon className="text-primary" />
              {label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

function Notifications() {
  const [read, setRead] = useState(false);
  const unread = read ? 0 : NOTIFICATIONS.filter((n) => n.unread).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative"
          aria-label={unread ? `Уведомления, новых: ${unread}` : "Уведомления"}
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 flex size-[18px] items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground ring-2 ring-background">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[min(380px,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Уведомления</p>
          <Button variant="link" size="sm" className="px-0" disabled={read} onClick={() => setRead(true)}>
            Прочитать все
          </Button>
        </div>
        <ul className="divide-y">
          {NOTIFICATIONS.map((n) => (
            <li key={n.title} className="flex gap-3 px-4 py-3.5">
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  n.unread && !read ? "bg-primary" : "bg-border",
                )}
              />
              <div className="min-w-0 text-sm">
                <p className="font-medium">{n.title}</p>
                <p className="mt-0.5 text-[13px] text-soft-foreground">{n.meta}</p>
                <p className="mt-1 text-xs text-muted-foreground">{n.time}</p>
              </div>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function Profile() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Профиль"
        className="flex items-center gap-2.5 rounded-xl p-1 text-left transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden sm:pr-2"
      >
        <PersonAvatar name={CURRENT_USER.name} className="bg-foreground text-background" />
        <span className="hidden leading-tight lg:block">
          <span className="block text-sm font-semibold">{CURRENT_USER.name}</span>
          <span className="block text-xs text-muted-foreground">{CURRENT_USER.role}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground lg:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuLabel>
          <span className="block">{CURRENT_USER.name}</span>
          <span className="block text-xs font-normal text-muted-foreground">{CURRENT_USER.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Settings /> Настройки
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/login">
            <LogOut /> Выйти
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const PHONE_TABS = NAV_ITEMS.filter((item) =>
  ["/", "/students", "/gradebook", "/schedule"].includes(item.to),
);

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyK" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh w-[76px] shrink-0 flex-col border-r bg-sidebar transition-[width] duration-300 md:flex",
          !collapsed && "xl:w-64",
        )}
      >
        <Link
          to="/"
          aria-label={`${BRAND.name}, на главную`}
          className={cn("flex h-[72px] items-center px-5", collapsed && "justify-center px-0")}
        >
          <span className={cn("hidden", !collapsed && "xl:block")}>
            <Logo />
          </span>
          <LogoMark className={cn(!collapsed && "xl:hidden")} />
        </Link>
        <NavList mode={collapsed ? "rail" : "auto"} />
        <div className={cn("hidden px-3 pb-3", !collapsed && "xl:block")}>
          <QuarterCard />
        </div>
        <div className="hidden border-t p-3 xl:block">
          <Button
            variant="ghost"
            className={cn("w-full text-soft-foreground", collapsed ? "px-0" : "justify-start px-3")}
            aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            {!collapsed && "Свернуть меню"}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md sm:gap-3 sm:px-6 md:h-[72px] lg:px-8">
          <Link to="/" className="md:hidden" aria-label={`${BRAND.name}, на главную`}>
            <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <LogoMark className="size-8" />
              {BRAND.name}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden h-10 w-full max-w-sm items-center gap-2.5 rounded-xl border border-input bg-card px-3.5 text-sm text-muted-foreground shadow-xs transition-colors hover:border-primary-light focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-hidden md:flex"
          >
            <Search className="size-4" />
            Поиск по школе
            <kbd className="ml-auto rounded-md bg-secondary px-1.5 py-0.5 font-sans text-xs">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden h-10 items-center rounded-xl px-1 text-sm whitespace-nowrap text-soft-foreground lg:flex">
              Учебный год <b className="ml-1.5 font-semibold text-foreground">{BRAND.year}</b>
            </span>
            <Button
              variant="outline"
              size="icon"
              className="md:hidden"
              aria-label="Поиск по школе"
              onClick={() => setSearchOpen(true)}
            >
              <Search />
            </Button>
            <Notifications />
            <Profile />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-12 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>

      <nav
        aria-label="Быстрый доступ"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        {PHONE_TABS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/", includeSearch: false }}
            className="group flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-soft-foreground data-[status=active]:font-semibold data-[status=active]:text-foreground"
          >
            <Icon className="size-[22px] group-data-[status=active]:text-primary" />
            {label}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-soft-foreground"
        >
          <Menu className="size-[22px]" />
          Меню
        </button>
      </nav>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-[300px] flex-col p-0">
          <SheetTitle className="sr-only">Меню</SheetTitle>
          <SheetDescription className="sr-only">Все разделы системы</SheetDescription>
          <div className="px-5 pt-5">
            <Logo />
          </div>
          <NavList mode="full" onNavigate={() => setMenuOpen(false)} />
          <div className="p-3">
            <QuarterCard />
          </div>
        </SheetContent>
      </Sheet>

      <GlobalSearch open={searchOpen} setOpen={setSearchOpen} />
    </div>
  );
}
