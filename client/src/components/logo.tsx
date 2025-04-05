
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
        {/* Graduation caps */}
        <path
          d="M10 18L20 12L30 18L20 24L10 18Z"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M20 24V28"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />
        
        {/* Connection circles representing reunion */}
        <circle 
          cx="15" 
          cy="30" 
          r="2.5" 
          className="text-primary" 
          fill="currentColor" 
        />
        <circle 
          cx="25" 
          cy="30" 
          r="2.5" 
          className="text-primary" 
          fill="currentColor" 
        />
        
        {/* Connecting arc showing reunion */}
        <path
          d="M15 30C15 30 20 26 25 30"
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
