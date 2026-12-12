import {
  BookOpen, Brain, Briefcase, Camera, ChartColumn, Cloud, CodeXml, Cpu, Database, Gamepad2, Globe, Megaphone,
  Music, Palette, PenTool, ShieldCheck, Smartphone, TrendingUp, Wrench,
} from 'lucide-react';

/** Icons that can be assigned to categories (the key is what is stored in the database). */
export const CATEGORY_ICONS = {
  Code2: CodeXml,
  BarChart3: ChartColumn,
  PenTool,
  Smartphone,
  Cloud,
  Brain,
  TrendingUp,
  ShieldCheck,
  BookOpen,
  Database,
  Cpu,
  Globe,
  Palette,
  Camera,
  Music,
  Megaphone,
  Briefcase,
  Gamepad2,
  Wrench,
};

export function CategoryIcon({ name, ...props }) {
  const Cmp = CATEGORY_ICONS[name] || BookOpen;
  return <Cmp aria-hidden="true" {...props} />;
}
