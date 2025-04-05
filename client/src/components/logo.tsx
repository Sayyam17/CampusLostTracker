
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
        {/* University Building Base */}
        <path
          d="M4 30L20 15L36 30"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        <path
          d="M8 30L8 35M32 30L32 35M16 30L16 35M24 30L24 35"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        {/* Connection Circles */}
        <circle cx="14" cy="22" r="3" className="text-primary" fill="currentColor" opacity="0.8"/>
        <circle cx="26" cy="22" r="3" className="text-primary" fill="currentColor" opacity="0.8"/>
        {/* Connecting Arc */}
        <path
          d="M14 22C14 22 20 18 26 22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
      </svg>
      <span className="ml-2 text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
        CampusReunite
      </span>
    </div>
  );
}
