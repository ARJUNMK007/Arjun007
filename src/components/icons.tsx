import {
  Award, Baby, Bone, FlaskConical, Heart, HeartPulse, House, IdCard, ScanLine, ShieldCheck, Sparkles, Stethoscope, Users,
  type LucideProps,
} from "lucide-react";
import type { IconKey } from "@/lib/clinic";

export function ToothIcon({ size = 24, strokeWidth = 1.75, className, ...rest }: LucideProps) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...(rest as React.SVGProps<SVGSVGElement>)}
    >
      <path d="M12 5.5C10.5 4 9 3.5 7.5 3.5 5 3.5 3.5 5.5 3.5 8c0 2.5 1 4 1.5 6s.8 6.5 2.5 6.5 2-3.5 2.5-5 1-2 2-2 1.5.5 2 2 .8 5 2.5 5 2-4.5 2.5-6.5 1.5-3.5 1.5-6c0-2.5-1.5-4.5-4-4.5-1.5 0-3 .5-4.5 2z" />
    </svg>
  );
}

const DEPT: Record<IconKey, React.ComponentType<LucideProps>> = {
  pulse: HeartPulse, stethoscope: Stethoscope, baby: Baby, tooth: ToothIcon, bone: Bone, scan: ScanLine, flask: FlaskConical, idcard: IdCard,
};

export function DeptIcon({ icon, ...props }: { icon: IconKey } & LucideProps) {
  const C = DEPT[icon];
  return <C aria-hidden="true" {...props} />;
}

const VALUE: Record<string, React.ComponentType<LucideProps>> = {
  home: House, users: Users, heart: Heart, award: Award, sparkles: Sparkles, shield: ShieldCheck,
};

export function ValueIcon({ icon, ...props }: { icon: string } & LucideProps) {
  const C = VALUE[icon] ?? Heart;
  return <C aria-hidden="true" {...props} />;
}

export function WhatsAppIcon({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.8 14.06c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.97 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}
