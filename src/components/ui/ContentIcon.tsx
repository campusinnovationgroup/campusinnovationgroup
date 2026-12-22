import React from "react";
import {
  ArrowLeftRight,
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Compass,
  FlaskConical,
  Gift,
  GraduationCap,
  Hammer,
  Handshake,
  HeartPulse,
  Landmark,
  Layers,
  Leaf,
  Rocket,
  Scale,
  Sparkles,
  Sprout,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import type { ContentIconKey } from "@/content/fr";

const ICON_MAP = {
  compass: Compass,
  hammer: Hammer,
  flask: FlaskConical,
  check: CheckCircle2,
  rocket: Rocket,
  trending: TrendingUp,
  briefcase: Briefcase,
  heart: HeartPulse,
  sprout: Sprout,
  landmark: Landmark,
  graduation: GraduationCap,
  scale: Scale,
  leaf: Leaf,
  layers: Layers,
  users: Users,
  calendar: CalendarDays,
  sparkles: Sparkles,
  handshake: Handshake,
  gift: Gift,
  userCheck: UserCheck,
  target: Target,
  award: Award,
  arrowLR: ArrowLeftRight,
  building: Building2,
} as const;

export function ContentIcon({
  name,
  className,
}: {
  name: ContentIconKey;
  className?: string;
}) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden="true" />;
}
