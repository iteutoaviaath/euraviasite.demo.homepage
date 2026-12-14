// debugState.ts
// Διαβάζουμε το URL για να δούμε αν υπάρχει το ?debug=true και να ενεργοποιήσουμε τον CameraDebugger
type DebugListener = (isDebug: boolean) => void;

class DebugState {
  isDebug: boolean;
  initialStep: number;
  private listeners: DebugListener[] = [];

  constructor() {
    // Διαβάζει αυτόματα το URL (π.χ. /projects/hermes?debug=true&step=2) για να ενεργοποιήσει
    // τον CameraDebugger και να ορίσει το αρχικό step.
    // Στον server δεν υπάρχει window — εκεί ξεκινάμε απλώς χωρίς debug.
    const urlParams = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : "",
    );
    this.isDebug = urlParams.get("debug") === "true";

    // Διαβάζει ποιο step θέλεις (αν δεν δοθεί, ξεκινάει από το 0)
    const step = urlParams.get("step");
    this.initialStep = step !== null ? parseInt(step, 10) : 0;

    if (this.isDebug) {
      console.log("🛠️ Camera Debugger Mode: ACTIVE (URL flag detected)");
    }
  }

  toggle() {
    this.isDebug = !this.isDebug;
    console.log("🛠️ Camera Debugger Mode:", this.isDebug ? "ON" : "OFF");
    this.listeners.forEach((listener) => listener(this.isDebug));
  }

  subscribe(listener: DebugListener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const debugState = new DebugState();
