interface Copo {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  soloDesktop?: boolean;
}

const COPOS: Copo[] = [
  { id: 1, left: "6%", size: 5, duration: "13s", delay: "-2s", opacity: 0.45 },
  { id: 2, left: "14%", size: 7, duration: "17s", delay: "-9s", opacity: 0.35, soloDesktop: true },
  { id: 3, left: "22%", size: 4, duration: "12s", delay: "-5s", opacity: 0.5 },
  { id: 4, left: "30%", size: 6, duration: "16s", delay: "-11s", opacity: 0.4, soloDesktop: true },
  { id: 5, left: "38%", size: 5, duration: "14s", delay: "-3s", opacity: 0.45 },
  { id: 6, left: "46%", size: 8, duration: "19s", delay: "-14s", opacity: 0.3, soloDesktop: true },
  { id: 7, left: "54%", size: 4, duration: "11.5s", delay: "-7s", opacity: 0.5 },
  { id: 8, left: "62%", size: 6, duration: "15.5s", delay: "-1s", opacity: 0.4, soloDesktop: true },
  { id: 9, left: "70%", size: 5, duration: "13.5s", delay: "-8s", opacity: 0.45 },
  { id: 10, left: "78%", size: 7, duration: "18s", delay: "-12s", opacity: 0.35, soloDesktop: true },
  { id: 11, left: "86%", size: 4, duration: "12.5s", delay: "-4s", opacity: 0.5 },
  { id: 12, left: "93%", size: 6, duration: "16.5s", delay: "-10s", opacity: 0.4 },
  { id: 13, left: "10%", size: 5, duration: "15s", delay: "-6s", opacity: 0.35, soloDesktop: true },
  { id: 14, left: "49%", size: 5, duration: "14.5s", delay: "-13s", opacity: 0.4 },
  { id: 15, left: "81%", size: 5, duration: "17.5s", delay: "-5s", opacity: 0.35, soloDesktop: true },
  { id: 16, left: "27%", size: 5, duration: "16s", delay: "-15s", opacity: 0.4 },
];

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {COPOS.map((copo) => (
        <span
          key={copo.id}
          className={`snowflake ${copo.soloDesktop ? "hidden sm:block" : ""}`}
          style={{
            left: copo.left,
            width: `${copo.size}px`,
            height: `${copo.size}px`,
            opacity: copo.opacity,
            animationDuration: copo.duration,
            animationDelay: copo.delay,
          }}
        />
      ))}
    </div>
  );
}
