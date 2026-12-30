import {
  BriefcaseBusiness,
  Car,
  Compass,
  FileCheck2,
  FileText,
  Globe2,
  Hotel,
  Palmtree,
  Plane,
  Route,
  ShieldCheck,
  type LucideProps,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  Plane,
  FileCheck2,
  Hotel,
  Palmtree,
  Route,
  Car,
  BriefcaseBusiness,
  FileText,
  Globe2,
  ShieldCheck,
  Compass,
};

export function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? Globe2;
  return <Icon {...props} />;
}
