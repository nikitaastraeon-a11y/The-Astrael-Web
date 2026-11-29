/* Stands in for the product mockup at the top of the sales page. Drawn rather
   than photographed so there is nothing to keep in sync with the price and
   nothing that implies pages you have not written. Swap it for a real mockup
   image whenever you have one. */
export function OfferCover({ title, kicker }: { title: string; kicker: string }) {
  return (
    <div aria-hidden className="relative mx-auto h-[290px] w-full max-w-[420px] select-none">
      <div className="absolute left-1/2 top-6 ml-[26px] h-[240px] w-[168px] -translate-x-1/2 rotate-[7deg] border border-[var(--line)] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.4)]" />
      <div className="absolute left-1/2 top-4 -ml-[26px] h-[248px] w-[172px] -translate-x-1/2 -rotate-[6deg] border border-[var(--line)] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.4)]" />

      <div className="absolute left-1/2 top-0 flex h-[268px] w-[186px] -translate-x-1/2 flex-col justify-between bg-[#111] p-5 text-white shadow-[0_22px_50px_-24px_rgb(0_0_0/0.65)]">
        <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-white/55">
          {kicker}
        </span>

        <svg viewBox="0 0 100 100" className="mx-auto h-20 w-20" fill="none">
          <circle cx="50" cy="50" r="34" stroke="white" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="50" cy="50" r="22" stroke="white" strokeOpacity="0.2" strokeWidth="1" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={50 + 22 * Math.cos(a)}
                y1={50 + 22 * Math.sin(a)}
                x2={50 + 34 * Math.cos(a)}
                y2={50 + 34 * Math.sin(a)}
                stroke="white"
                strokeOpacity="0.3"
                strokeWidth="1"
              />
            );
          })}
          {[
            [0.4, 0.9],
            [2.1, 0.62],
            [3.4, 0.85],
            [4.9, 0.5],
            [5.7, 0.75],
          ].map(([a, r], i) => (
            <circle
              key={i}
              cx={50 + 34 * r * Math.cos(a)}
              cy={50 + 34 * r * Math.sin(a)}
              r="2.2"
              fill="white"
              fillOpacity="0.9"
            />
          ))}
        </svg>

        <span className="text-[13px] font-extrabold leading-tight tracking-[-0.02em]">{title}</span>
      </div>
    </div>
  );
}
