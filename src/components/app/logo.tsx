import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={cn("text-primary", className)}
      fill="none"
    >
      <defs>
        <linearGradient id="leaf-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "hsl(var(--primary))", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "hsl(140 30% 65%)", stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      {/* Sparkles */}
      <path d="M60 25l2.5-5 2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5z" fill="#FBBF24" />
      <path d="M55 35l1.5-3 1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5z" fill="#FBBF24" />

      {/* Face */}
      <path 
        d="M 85,90 C 80,85 78,80 78,75 C 78,65 82,60 88,58 C 85,50 80,45 75,42 C 70,45 65,50 62,55 C 60,45 55,40 50,38 C 55,30 60,20 62,10" 
        stroke="hsl(var(--accent))" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Leaves/Hair */}
      <path 
        d="M 62,10 C 50,25 45,40 48,55 C 40,50 35,40 38,30"
        stroke="url(#leaf-gradient)" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <path 
        d="M 50,38 C 40,42 30,50 25,60 C 30,55 40,58 48,65" 
        stroke="hsl(var(--primary))" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
       <path 
        d="M 48,55 C 50,70 45,85 40,95"
        stroke="hsl(var(--accent))" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <path 
        d="M 45,25 C 50,35 55,40 62,40"
        stroke="url(#leaf-gradient)" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
    </svg>
  );
}
