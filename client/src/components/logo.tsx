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
        {/* Main circle */}
        <circle
          cx="20"
          cy="20"
          r="18"
          className="text-primary"
          stroke="currentColor"
          strokeWidth="2"
          fill="currentColor"
          fillOpacity="0.1"
        />

        {/* College building silhouette */}
        <path
          d="M13 28V20H27V28"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />

        {/* Roof */}
        <path
          d="M12 20L20 14L28 20"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary"
        />

        {/* People connecting */}
        <circle cx="16" cy="17" r="2" fill="currentColor" className="text-primary"/>
        <circle cx="24" cy="17" r="2" fill="currentColor" className="text-primary"/>

        {/* Connection arc */}
        <path
          d="M16 17C16 17 20 15 24 17"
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