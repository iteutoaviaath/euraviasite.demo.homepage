import { useEffect, useState } from "react";

import { quad3dPanelText } from "@/data/quad3dData";

import { SENSOR_RANGE, SENSORS } from "../SceneCanvas/drone/autopilot";
import { setAutopilotPaused, subscribePaused, telemetry } from "../SceneCanvas/drone/telemetry";

// Στυλ: SensorPanel.css (φορτώνεται από styles/global.css)

// =========================================================================
// HUD ΤΗΛΕΜΕΤΡΙΑΣ: ζωντανές αποστάσεις αισθητήρων + κατάσταση autopilot.
// Διαβάζει το κοινό telemetry object 10 φορές το δευτερόλεπτο.
// =========================================================================
const level = (d: number) => (d < 0.7 ? "danger" : d < 1.4 ? "warn" : "safe");

const takeSnapshot = () => ({ ...telemetry, sensors: { ...telemetry.sensors } });

export function SensorPanel() {
  const [snap, setSnap] = useState(takeSnapshot);
  const [paused, setPaused] = useState(telemetry.paused);

  useEffect(() => {
    const id = setInterval(() => {
      setSnap(takeSnapshot());
    }, 100);
    const unsub = subscribePaused(setPaused);
    return () => {
      clearInterval(id);
      unsub();
    };
  }, []);

  const docked = snap.flight < 0.5;
  const modeClass = docked
    ? "docked"
    : snap.mode === "AVOID"
      ? "avoid"
      : snap.mode === "HOLD"
        ? "hold"
        : "ok";

  return (
    <aside className={`sensor-panel ${docked ? "is-docked" : ""}`}>
      <div className="sp-head">
        <span className="sp-title">{quad3dPanelText.title}</span>
        <span className={`sp-mode ${modeClass}`}>{snap.mode}</span>
      </div>

      <div className="sp-bars">
        {SENSORS.map((s) => {
          const d = snap.sensors[s.id] ?? SENSOR_RANGE;
          const pct = Math.min(100, (d / SENSOR_RANGE) * 100);
          return (
            <div className="sp-row" key={s.id}>
              <span className="sp-label">{s.id}</span>
              <div className="sp-track">
                <div className={`sp-fill ${level(d)}`} style={{ width: `${pct}%` }} />
              </div>
              <span className="sp-val">{d >= SENSOR_RANGE - 0.01 ? "—" : `${d.toFixed(2)}m`}</span>
            </div>
          );
        })}
      </div>

      <div className="sp-stats">
        <div>
          <span>{quad3dPanelText.altitude}</span>
          <strong>{snap.altitude.toFixed(2)} m</strong>
        </div>
        <div>
          <span>{quad3dPanelText.speed}</span>
          <strong>{snap.speed.toFixed(2)} m/s</strong>
        </div>
        <div>
          <span>{quad3dPanelText.heading}</span>
          <strong>{Math.round(snap.heading).toString().padStart(3, "0")}°</strong>
        </div>
      </div>

      <button
        type="button"
        className={`xray-btn interactive sp-btn ${paused ? "active" : ""}`}
        onClick={() => setAutopilotPaused(!paused)}
        disabled={docked}
      >
        {paused ? quad3dPanelText.resume : quad3dPanelText.hold}
      </button>
    </aside>
  );
}
