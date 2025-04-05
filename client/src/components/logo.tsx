
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-pulse"
      >
        {/* Graduation Cap */}
        <path
          d="M8 20L20 14L32 20L20 26L8 20Z"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        <path
          d="M20 26V32"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        {/* Connected People */}
        <circle cx="15" cy="28" r="2" className="text-primary" fill="currentColor"/>
        <circle cx="25" cy="28" r="2" className="text-primary" fill="currentColor"/>
        <path
          d="M15 28C15 28 20 24 25 28"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
        {/* Tassel */}
        <path
          d="M32 20C32 20 33 23 31 25"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
          className="text-primary"
        />
      </svg>
      <span className="ml-2 text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
        CampusReunite
      </span>
    </div>
  );
}
