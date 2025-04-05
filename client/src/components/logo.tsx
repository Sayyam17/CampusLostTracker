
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
        {/* University Building */}
        <path
          d="M8 15L20 8L32 15L20 22L8 15Z"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M12 15V30M28 15V30M20 22V30"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        {/* Pillars base */}
        <path
          d="M10 30H30"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        {/* People reuniting */}
        <circle 
          cx="16" 
          cy="26" 
          r="2" 
          className="text-primary" 
          fill="currentColor"
        />
        <circle 
          cx="24" 
          cy="26" 
          r="2" 
          className="text-primary" 
          fill="currentColor"
        />
        {/* Connection heart */}
        <path
          d="M16 26C16 26 20 22 24 26"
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
