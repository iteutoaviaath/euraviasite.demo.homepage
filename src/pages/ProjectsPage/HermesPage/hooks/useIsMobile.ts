import { useEffect, useState } from "react";

/** true όταν το πλάτος του παραθύρου είναι ≤ breakpoint (px). Ενημερώνεται στο resize. */
export function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => {
    // Έλεγχος αν υπάρχει το window (ασφάλεια για SSR περιβάλλοντα)
    if (typeof window !== "undefined") {
      return window.innerWidth <= breakpoint;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= breakpoint);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);

  return isMobile;
}
