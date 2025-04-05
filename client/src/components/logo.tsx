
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
        {/* Main circle representing unity */}
        <circle 
          cx="20" 
          cy="20" 
          r="16" 
          className="text-primary" 
          stroke="currentColor" 
          strokeWidth="2"
          fill="none"
        />
        
        {/* Connection arc */}
        <path
          d="M12 24C12 24 20 16 28 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
        
        {/* Person/community dot */}
        <circle 
          cx="20" 
          cy="12" 
          r="3" 
          className="text-primary" 
          fill="currentColor"
        />
        
        {/* Foundation line */}
        <line 
          x1="12" 
          y1="30" 
          x2="28" 
          y2="30" 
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
