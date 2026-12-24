/*
 * Demo data for the interface. Everything is generated deterministically, so the
 * server and the browser render the same values and totals agree between pages.
 */

export const BRAND = {
  name: "Амид",
  tagline: "Управление школой",
  year: "2026/27",
  quarter: "2-я четверть",
} as const;

export const CURRENT_USER = {
  first: "Дилноза",
  name: "Каримова Дилноза",
  role: "Завуч",
  email: "d.karimova@example.com",
} as const;

export const TODAY = { label: "Четверг, 24 декабря", day: 3, slot: 3 } as const;

/* ---------- helpers ---------- */

function rnd(seed: number): number {
  let t = (seed * 0x9e3779b1 + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function pick<T>(list: readonly T[], index: number): T {
  const value = list[((index % list.length) + list.length) % list.length];
  if (value === undefined) throw new Error("pick: empty list");
  return value;
}

const choose = <T>(list: readonly T[], seed: number): T =>
  pick(list, Math.floor(rnd(seed) * list.length));

export const fmt = (value: number, digits = 1): string => value.toFixed(digits).replace(".", ",");

export function plural(n: number, one: string, few: string, many: string): string {
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return one;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
  return many;
}

export const average = (values: readonly number[]): number =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;

/* ---------- names ---------- */

const MALE = "Алишер Тимур Фаррух Далер Сухроб Амир Рустам Артём Камрон Максим Бехруз Шахзод Иван Парвиз Азиз Даниил Умед Сардор Кирилл Мухаммад Джамшед Егор Илхом Манучехр".split(" ");
const FEMALE = "Мадина Зарина Нигина Анна Фарзона Малика София Ситора Мехрангиз Дарья Парвина Амина Полина Сабрина Шахноза Мария Гулнора Нозанин Ксения Лола Тахмина Виктория Замира Омина".split(" ");
const SURNAMES = "Каримов Рахимов Назаров Иванов Саидов Юсупов Шарипов Соколов Мирзоев Холов Давлатов Петров Абдуллоев Кодиров Гафуров Ким Рахмонов Ахмедов Кузнецов Собиров Турсунов Исмоилов Волков Хакимов Бобоев Азимов Морозов Зокиров Усмонов Одинаев Латипов Орлов Сафаров Маликов Ниёзов Лебедев Джураев Раджабов Валиев Расулов".split(" ");
const PATRONYMICS = "Рустамов Сергеев Алишеров Фаррухов Андреев Саидов Дмитриев Каримов Тимуров Анваров Олегов Далеров Бахтиёров Игорев Хусейнов Шухратов Павлов Абдуллоев Мансуров Викторов".split(" ");

interface PersonName {
  last: string;
  first: string;
  patronymic: string;
  female: boolean;
}

function person(seed: number, femaleShare = 0.5): PersonName {
  const female = rnd(seed + 1) < femaleShare;
  const base = choose(SURNAMES, seed + 2);
  return {
    female,
    last: female && base.endsWith("в") ? `${base}а` : base,
    first: choose(female ? FEMALE : MALE, seed + 3),
    patronymic: choose(PATRONYMICS, seed + 4) + (female ? "на" : "ич"),
  };
}

/* ---------- subjects ---------- */

export type Area = "Точные науки" | "Языки" | "Естествознание" | "Общество" | "Искусство и спорт";

export interface Subject {
  id: string;
  name: string;
  area: Area;
  from: number;
  to: number;
  hours: number;
  avg: number;
}

export const SUBJECTS: readonly Subject[] = [
  { id: "math", name: "Математика", area: "Точные науки", from: 1, to: 6, hours: 5, avg: 4.12 },
  { id: "alg", name: "Алгебра", area: "Точные науки", from: 7, to: 11, hours: 4, avg: 3.84 },
  { id: "geom", name: "Геометрия", area: "Точные науки", from: 7, to: 11, hours: 2, avg: 3.91 },
  { id: "inf", name: "Информатика", area: "Точные науки", from: 5, to: 11, hours: 2, avg: 4.41 },
  { id: "rus", name: "Русский язык", area: "Языки", from: 1, to: 11, hours: 4, avg: 4.02 },
  { id: "lit", name: "Литература", area: "Языки", from: 1, to: 11, hours: 3, avg: 4.33 },
  { id: "eng", name: "Английский язык", area: "Языки", from: 2, to: 11, hours: 3, avg: 4.18 },
  { id: "world", name: "Окружающий мир", area: "Естествознание", from: 1, to: 4, hours: 3, avg: 4.52 },
  { id: "phys", name: "Физика", area: "Естествознание", from: 7, to: 11, hours: 3, avg: 3.79 },
  { id: "chem", name: "Химия", area: "Естествознание", from: 8, to: 11, hours: 2, avg: 3.88 },
  { id: "bio", name: "Биология", area: "Естествознание", from: 5, to: 11, hours: 2, avg: 4.21 },
  { id: "geo", name: "География", area: "Общество", from: 5, to: 11, hours: 2, avg: 4.15 },
  { id: "hist", name: "История", area: "Общество", from: 5, to: 11, hours: 2, avg: 4.09 },
  { id: "soc", name: "Обществознание", area: "Общество", from: 8, to: 11, hours: 1, avg: 4.24 },
  { id: "pe", name: "Физкультура", area: "Искусство и спорт", from: 1, to: 11, hours: 2, avg: 4.76 },
  { id: "art", name: "ИЗО", area: "Искусство и спорт", from: 1, to: 7, hours: 1, avg: 4.68 },
  { id: "mus", name: "Музыка", area: "Искусство и спорт", from: 1, to: 7, hours: 1, avg: 4.71 },
];

export const subjectById = (id: string): Subject =>
  SUBJECTS.find((s) => s.id === id) ?? pick(SUBJECTS, 0);

export const subjectsForGrade = (grade: number): Subject[] =>
  SUBJECTS.filter((s) => grade >= s.from && grade <= s.to);

/* ---------- teachers ---------- */

export type TeacherStatus = "На работе" | "В отпуске" | "Болеет";

export interface Teacher {
  id: string;
  name: string;
  patronymic: string;
  position: string;
  subjectIds: readonly string[];
  category: string;
  experience: number;
  hours: number;
  room: number;
  status: TeacherStatus;
  email: string;
  phone: string;
}

const STAFF: readonly (readonly [position: string, subjectIds: readonly string[], count: number])[] = [
  ["Математика", ["math", "alg", "geom"], 8],
  ["Информатика", ["inf"], 3],
  ["Русский язык и литература", ["rus", "lit"], 8],
  ["Английский язык", ["eng"], 7],
  ["Начальные классы", ["world"], 4],
  ["Физика", ["phys"], 3],
  ["Химия", ["chem"], 2],
  ["Биология", ["bio"], 3],
  ["География", ["geo"], 2],
  ["История и обществознание", ["hist", "soc"], 4],
  ["Физкультура", ["pe"], 4],
  ["ИЗО", ["art"], 2],
  ["Музыка", ["mus"], 2],
];

const phone = (n: number): string =>
  `+000 00 000-${String(n % 100).padStart(2, "0")}-${String((n * 7) % 100).padStart(2, "0")}`;

export const TEACHERS: readonly Teacher[] = STAFF.flatMap(([position, subjectIds, count]) =>
  Array.from({ length: count }, (_, i) => ({ position, subjectIds, i })),
).map(({ position, subjectIds }, index) => {
  const seed = 9000 + index * 17;
  const p = person(seed, 0.68);
  const experience = 1 + Math.floor(rnd(seed + 5) * 28);
  return {
    id: `t${index + 1}`,
    name: `${p.last} ${p.first}`,
    patronymic: p.patronymic,
    position,
    subjectIds,
    category:
      experience > 14 ? "Высшая категория" : experience > 4 ? "Первая категория" : "Молодой специалист",
    experience,
    hours: 16 + Math.floor(rnd(seed + 6) * 15),
    room: 101 + ((index * 7) % 3) * 100 + (index % 18),
    status: index % 17 === 5 ? "Болеет" : index === 30 ? "В отпуске" : "На работе",
    email: `teacher${index + 1}@example.com`,
    phone: phone(index + 11),
  };
});

export const POSITIONS = STAFF.map(([position]) => position);

export const teachersForSubject = (subjectId: string): Teacher[] =>
  TEACHERS.filter((t) => t.subjectIds.includes(subjectId));

/* ---------- classes and students ---------- */

export type StudentStatus = "Учится" | "Болеет" | "Под вниманием";
export type DayMark = "present" | "late" | "sick" | "absent";

export interface Student {
  id: string;
  index: number;
  name: string;
  patronymic: string;
  female: boolean;
  classId: string;
  birth: string;
  avg: number;
  attendance: number;
  status: StudentStatus;
  today: DayMark;
  parent: string;
  parentPhone: string;
}

export interface SchoolClass {
  id: string;
  index: number;
  grade: number;
  letter: string;
  room: number;
  profile: string;
  teacher: Teacher;
  students: readonly Student[];
  avg: number;
  attendance: number;
  presentToday: number;
  quality: number;
}

const pad = (n: number): string => String(n).padStart(2, "0");

function makeStudent(classId: string, grade: number, seed: number): Omit<Student, "id" | "index"> {
  const p = person(seed);
  const parent = person(seed + 900_000, 0.7);
  const avg = Math.min(5, 5.02 - rnd(seed + 5) ** 1.35 * (1.35 + grade * 0.075));
  const attendance = Math.round(100 - rnd(seed + 6) ** 2.6 * 24);
  const roll = rnd(seed + 7);
  const today: DayMark = roll < 0.915 ? "present" : roll < 0.945 ? "late" : roll < 0.98 ? "sick" : "absent";
  const parentBase = p.female && p.last.endsWith("ва") ? p.last.slice(0, -1) : p.last;
  return {
    name: `${p.last} ${p.first}`,
    patronymic: p.patronymic,
    female: p.female,
    classId,
    birth: `${pad(1 + Math.floor(rnd(seed + 8) * 28))}.${pad(1 + Math.floor(rnd(seed + 9) * 12))}.${2019 - grade}`,
    avg,
    attendance,
    today,
    status: today === "sick" ? "Болеет" : avg < 3.3 || attendance < 80 ? "Под вниманием" : "Учится",
    parent: `${parent.female && parentBase.endsWith("в") ? `${parentBase}а` : parentBase} ${parent.first}`,
    parentPhone: phone(seed),
  };
}

const PROFILES: Record<number, readonly string[]> = {
  10: ["Физико-математический", "Гуманитарный"],
  11: ["Физико-математический", "Гуманитарный"],
};

export const CLASSES: readonly SchoolClass[] = Array.from({ length: 11 }, (_, g) => g + 1)
  .flatMap((grade) => (grade <= 6 ? ["А", "Б", "В"] : ["А", "Б"]).map((letter) => ({ grade, letter })))
  .map(({ grade, letter }, index) => {
    const id = `${grade}${letter}`;
    const size = 27 + Math.floor(rnd(index + 400) * 7);
    const students = Array.from({ length: size }, (_, i) =>
      makeStudent(id, grade, 20_000 + index * 1000 + i * 23),
    )
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
      .map((s, i) => ({ ...s, id: `${26 - grade}${pad(index + 1)}${pad(i + 1)}`, index: i }));
    return {
      id,
      index,
      grade,
      letter,
      room: (grade <= 4 ? 100 : grade <= 8 ? 200 : 300) + 1 + (index % 14),
      profile: PROFILES[grade]?.[letter === "А" ? 0 : 1] ?? (grade <= 4 ? "Начальная школа" : "Общеобразовательный"),
      teacher: pick(TEACHERS, index * 11),
      students,
      avg: average(students.map((s) => s.avg)),
      attendance: average(students.map((s) => s.attendance)),
      presentToday: students.filter((s) => s.today === "present" || s.today === "late").length,
      quality: Math.round((students.filter((s) => s.avg >= 3.5).length / size) * 100),
    };
  });

export const classById = (id: string | undefined): SchoolClass =>
  CLASSES.find((c) => c.id === id) ?? CLASSES.find((c) => c.id === "9А") ?? pick(CLASSES, 0);

export const STUDENTS: readonly Student[] = CLASSES.flatMap((c) => c.students);

/* ---------- lessons ---------- */

export const DAYS = [
  { short: "Пн", name: "Понедельник", date: "21 дек" },
  { short: "Вт", name: "Вторник", date: "22 дек" },
  { short: "Ср", name: "Среда", date: "23 дек" },
  { short: "Чт", name: "Четверг", date: "24 дек" },
  { short: "Пт", name: "Пятница", date: "25 дек" },
] as const;

export const BELLS = [
  ["08:30", "09:15"],
  ["09:25", "10:10"],
  ["10:25", "11:10"],
  ["11:25", "12:10"],
  ["12:20", "13:05"],
  ["13:15", "14:00"],
  ["14:10", "14:55"],
] as const;

export interface Lesson {
  subject: Subject;
  teacher: Teacher;
  room: number;
}

/** Week of a class: lessons by day, the same subject at most once a day. */
export function weekFor(cls: SchoolClass): Lesson[][] {
  const days: Lesson[][] = DAYS.map(() => []);
  let slot = cls.index;
  for (const subject of [...subjectsForGrade(cls.grade)].sort((a, b) => b.hours - a.hours)) {
    const staff = teachersForSubject(subject.id);
    const teacher = pick(staff, cls.index);
    const lesson = { subject, teacher, room: subject.id === "pe" ? 0 : teacher.room };
    for (let h = 0; h < subject.hours; h++) {
      pick(days, slot++).push(lesson);
    }
  }
  return days.map((lessons, d) =>
    lessons
      .slice(0, BELLS.length)
      .map((lesson, i) => ({ lesson, order: rnd(cls.index * 100 + d * 10 + i + 77) }))
      .sort((a, b) => a.order - b.order)
      .map(({ lesson }) => lesson),
  );
}

export const roomLabel = (room: number): string => (room === 0 ? "Спортзал" : `Каб. ${room}`);

/* ---------- gradebook ---------- */

export type Mark = "5" | "4" | "3" | "2" | "Н";

export const LESSON_DATES = [
  { date: "02.12", day: "ср" },
  { date: "04.12", day: "пт" },
  { date: "07.12", day: "пн" },
  { date: "09.12", day: "ср", kind: "С/р" },
  { date: "11.12", day: "пт" },
  { date: "14.12", day: "пн", kind: "Тест" },
  { date: "16.12", day: "ср" },
  { date: "18.12", day: "пт" },
  { date: "21.12", day: "пн" },
  { date: "23.12", day: "ср", kind: "К/р" },
] as const satisfies readonly { date: string; day: string; kind?: string }[];

export function markFor(student: Student, subjectId: string, column: number): Mark | null {
  const seed =
    Number(student.id) * 13 + SUBJECTS.findIndex((s) => s.id === subjectId) * 701 + column * 37;
  const roll = rnd(seed);
  const isTest = column === 9 || column === 5 || column === 3;
  if (roll > 0.96 || rnd(seed + 5) * 100 > student.attendance + 4) return "Н";
  if (!isTest && roll > 0.42) return null;
  const value = Math.round(student.avg + (rnd(seed + 3) - 0.5) * 1.5);
  return pick(["2", "3", "4", "5"] as const, Math.min(5, Math.max(2, value)) - 2);
}

/* ---------- school totals ---------- */

const share = (from: number, to: number): number =>
  STUDENTS.filter((s) => s.avg >= from && s.avg < to).length;

export const TOTALS = {
  students: STUDENTS.length,
  teachers: TEACHERS.length,
  classes: CLASSES.length,
  avg: average(STUDENTS.map((s) => s.avg)),
  presentToday: CLASSES.reduce((sum, c) => sum + c.presentToday, 0),
  attendanceToday: (CLASSES.reduce((sum, c) => sum + c.presentToday, 0) / STUDENTS.length) * 100,
  distribution: { five: share(4.5, 6), four: share(3.5, 4.5), three: share(2.5, 3.5), two: share(0, 2.5) },
} as const;

export const PARALLELS = Array.from({ length: 11 }, (_, g) => {
  const students = STUDENTS.filter((s) => Number.parseInt(s.classId, 10) === g + 1);
  const part = (from: number, to: number) =>
    Math.round((students.filter((s) => s.avg >= from && s.avg < to).length / students.length) * 100);
  const five = part(4.5, 6);
  const four = part(3.5, 4.5);
  return {
    grade: g + 1,
    label: `${g + 1} кл.`,
    count: students.length,
    avg: Number(average(students.map((s) => s.avg)).toFixed(2)),
    five,
    four,
    three: 100 - five - four,
  };
});

const today = Number(TOTALS.attendanceToday.toFixed(1));

export const ATTENDANCE_TREND = {
  weeks: [
    ["11 дек", 93.1, 91.8], ["14 дек", 92.4, 92.2], ["15 дек", 93.8, 92.6], ["16 дек", 94.6, 91.9],
    ["17 дек", 94.1, 92.4], ["18 дек", 92.7, 91.2], ["21 дек", 93.9, 92.0], ["22 дек", 95.2, 92.8],
    ["23 дек", 94.8, 92.5], ["24 дек", today, 92.1],
  ],
  quarter: [
    ["9 ноя", 95.4, 94.1], ["16 ноя", 94.9, 93.6], ["23 ноя", 93.2, 92.9], ["30 ноя", 92.6, 91.4],
    ["7 дек", 92.9, 91.0], ["14 дек", 93.5, 91.9], ["21 дек", 94.5, 92.3],
  ],
  year: [["Сен", 96.8, 96.1], ["Окт", 95.1, 94.4], ["Ноя", 94.0, 93.0], ["Дек", 93.6, 91.8]],
} as const;

/** Attendance per school day of December 2026; null marks days outside the period. */
export const DECEMBER: readonly (readonly (readonly [day: number, value: number | null] | null)[])[] = [
  [null, [1, 92.1], [2, 92.8], [3, 93.4], [4, 91.6]],
  [[7, 91.9], [8, 92.7], [9, 93.6], [10, 93.9], [11, 93.1]],
  [[14, 92.4], [15, 93.8], [16, 94.6], [17, 94.1], [18, 92.7]],
  [[21, 93.9], [22, 95.2], [23, 94.8], [24, today], [25, null]],
];

export const EVENTS = [
  { day: "25", month: "дек", title: "Новогодний концерт", meta: "Актовый зал, 13:00", tone: "success" },
  { day: "25", month: "дек", title: "Итоги 2-й четверти", meta: "Крайний срок оценок, 18:00", tone: "warning" },
  { day: "11", month: "янв", title: "Начало 3-й четверти", meta: "Все классы, 08:30", tone: "neutral" },
  { day: "14", month: "янв", title: "Педагогический совет", meta: "Каб. 301, 15:30", tone: "info" },
] as const;

export const NOTIFICATIONS = [
  { title: "Не выставлены оценки за контрольную", meta: "8Б, Алгебра", time: "12 мин назад", unread: true },
  { title: "Замена урока", meta: "6А, 5-й урок: вместо физкультуры информатика", time: "40 мин назад", unread: true },
  { title: "Заявление на перевод", meta: "Новый ученик в 4В", time: "Сегодня, 09:10", unread: true },
  { title: "Отчёт по посещаемости готов", meta: "За период 14–18 декабря", time: "Вчера, 17:45", unread: false },
] as const;
