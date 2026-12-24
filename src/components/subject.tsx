import {
  Atom,
  Binary,
  BookOpen,
  Calculator,
  Dna,
  Dumbbell,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  Leaf,
  Music,
  Palette,
  PenLine,
  Scale,
  Sigma,
  Triangle,
  type LucideIcon,
} from "lucide-react";

import { TONE_SOFT, type Tone } from "@/components/kit";
import type { Area, Subject } from "@/data/school";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  math: Calculator,
  alg: Sigma,
  geom: Triangle,
  inf: Binary,
  rus: PenLine,
  lit: BookOpen,
  eng: Languages,
  world: Leaf,
  phys: Atom,
  chem: FlaskConical,
  bio: Dna,
  geo: Globe2,
  hist: Landmark,
  soc: Scale,
  pe: Dumbbell,
  art: Palette,
  mus: Music,
};

export const AREA_TONE: Record<Area, Tone> = {
  "Точные науки": "info",
  Языки: "violet",
  Естествознание: "success",
  Общество: "warning",
  "Искусство и спорт": "neutral",
};

export function SubjectIcon({ subject, className }: { subject: Subject; className?: string }) {
  const Icon = ICONS[subject.id] ?? BookOpen;
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl",
        TONE_SOFT[AREA_TONE[subject.area]],
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
