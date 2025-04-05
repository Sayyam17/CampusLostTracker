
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
          r="15"
          className="text-primary"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2"
        />
        
        {/* Graduate caps */}
        <path
          d="M13 16L20 13L27 16L20 19L13 16"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-primary"
          fill="none"
        />
        
        {/* People dots */}
        <circle 
          cx="15" 
          cy="24" 
          r="2" 
          className="text-primary" 
          fill="currentColor"
        />
        <circle 
          cx="25" 
          cy="24" 
          r="2" 
          className="text-primary" 
          fill="currentColor"
        />
        
        {/* Connecting arc */}
        <path
          d="M15 24C15 24 20 21 25 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
        
        {/* Inner decorative ring */}
        <circle
          cx="20"
          cy="20"
          r="10"
          className="text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 2"
          className="text-primary"
        />
      </svg>
      <span className="ml-2 text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
        CampusReunite
      </span>
    </div>
  );
}
