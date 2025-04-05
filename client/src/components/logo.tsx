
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
          d="M8 30H32"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        
        {/* Main Building Structure */}
        <path
          d="M10 30V20H30V30"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        
        {/* Roof/Dome */}
        <path
          d="M8 20L20 12L32 20"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        
        {/* Pillars */}
        <path
          d="M14 20V30M20 20V30M26 20V30"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        
        {/* Windows */}
        <rect x="15" y="22" width="2" height="2" fill="currentColor" className="text-primary"/>
        <rect x="19" y="22" width="2" height="2" fill="currentColor" className="text-primary"/>
        <rect x="23" y="22" width="2" height="2" fill="currentColor" className="text-primary"/>
        
        {/* People Reuniting */}
        <circle cx="16" cy="16" r="1.5" fill="currentColor" className="text-primary"/>
        <circle cx="24" cy="16" r="1.5" fill="currentColor" className="text-primary"/>
        
        {/* Connection Arc */}
        <path
          d="M16 16C16 16 20 14 24 16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="text-primary"
        />
      </svg>
      <span className="ml-2 text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
        CampusReunite
      </span>
    </div>
  );
}
