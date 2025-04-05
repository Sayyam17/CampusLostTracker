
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
      >
        {/* Outer Circle */}
        <circle
          cx="20"
          cy="20"
          r="19"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="none"
        />
        
        {/* Building Base */}
        <rect
          x="10"
          y="28"
          width="20"
          height="2"
          className="text-primary"
          fill="currentColor"
        />
        
        {/* Main Building Structure */}
        <path
          d="M12 28V18H28V28"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        
        {/* Classical Columns */}
        <path
          d="M14 18V28M18 18V28M22 18V28M26 18V28"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-primary"
        />
        
        {/* Building Dome */}
        <path
          d="M10 18C10 18 20 12 30 18"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
        />
        
        {/* Reunion Symbol */}
        <circle cx="16" cy="15" r="2.5" fill="currentColor" className="text-primary"/>
        <circle cx="24" cy="15" r="2.5" fill="currentColor" className="text-primary"/>
        <path
          d="M16 15C16 15 20 13 24 15"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-primary"
        />
          className="text-primary"
        />
      </svg>
      <span className="ml-2 text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
        CampusReunite
      </span>
    </div>
  );
}
