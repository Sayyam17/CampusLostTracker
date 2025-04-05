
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
        {/* Building Base */}
        <rect
          x="8"
          y="28"
          width="24"
          height="2"
          className="text-primary"
          fill="currentColor"
        />
        
        {/* Main Building Structure */}
        <path
          d="M10 28V16H30V28"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        
        {/* Classical Columns */}
        <path
          d="M13 16V28M17 16V28M23 16V28M27 16V28"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-primary"
        />
        
        {/* Building Dome */}
        <path
          d="M8 16C8 16 20 8 32 16"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        
        {/* Windows */}
        <rect x="14" y="20" width="2" height="3" fill="currentColor" className="text-primary"/>
        <rect x="19" y="20" width="2" height="3" fill="currentColor" className="text-primary"/>
        <rect x="24" y="20" width="2" height="3" fill="currentColor" className="text-primary"/>
        
        {/* Reunion Symbol - Connecting Circles */}
        <circle cx="15" cy="12" r="2" fill="currentColor" className="text-primary"/>
        <circle cx="25" cy="12" r="2" fill="currentColor" className="text-primary"/>
        
        {/* Connecting Arc */}
        <path
          d="M15 12C15 12 20 10 25 12"
          stroke="currentColor"
          strokeWidth="2"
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
