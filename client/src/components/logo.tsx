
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
        <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2" className="text-primary"/>
        <path
          d="M15 20C15 17.2386 17.2386 15 20 15C22.7614 15 25 17.2386 25 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-primary"
        />
        <circle cx="20" cy="12" r="2" fill="currentColor" className="text-primary"/>
        <path
          d="M12 28L28 28"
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
