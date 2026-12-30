// Original line illustrations redrawn from the wireframes; colours follow the theme.
const paths = {
  chair: <><path d="M14 30V15a6 6 0 0 1 6-6h10a6 6 0 0 1 6 6v15" /><rect x="8" y="30" width="34" height="7" rx="3" /><path d="M14 37l-4 12M36 37l4 12" /></>,
  lamp: <><path d="M16 9h18l6 18H10z M25 27v18 M15 45h20 M33 27v8" /></>,
  bike: <><circle cx="11" cy="35" r="9" /><circle cx="39" cy="35" r="9" /><path d="M11 35l8-15h14l6 15M19 20l6 15 8-15-3-8h5M16 16h8M11 35h14" /></>,
  shirt: <><path d="M18 9l-12 8 5 9 5-3v20h18V23l5 3 5-9-12-8c-2 6-12 6-14 0z" /></>,
  box: <><path d="M8 17l17-9 17 9v18l-17 9-17-9z M8 17l17 9 17-9 M25 26v18" /></>,
};
export function ItemArt({ kind = "box", size = 104 }) {
  return (
    <span className="grid aspect-square place-items-center rounded-full bg-mint text-brand" style={{ width: size * 1.5 }}>
      <svg width={size} height={size} viewBox="0 0 50 54" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind] || paths.box}</svg>
    </span>
  );
}

const Spark = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-13C2-4 3-2 10 0 3 2 2 4 0 13-2 4-3 2-10 0-3-2-2-4 0-13Z" fill="var(--art-side)" stroke="var(--brand)" strokeWidth="2" />;

export function ScanArt({ className = "" }) {
  return (
    <svg viewBox="0 0 390 300" className={className} role="img" aria-label="A wooden chair being scanned with a phone" stroke="var(--art-line)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <g fill="var(--art-fill)">
        <path d="M58 92l15-3 16 76-13 4zM146 62l12 1 5 75-10 1z" />
        <path d="M76 160l13 3-14 98-9-1zM135 180l14-3 20 104-10 2zM158 172l8 1 4 60-7 1z" />
        <path d="M46 79Q92 36 180 39q17 2 15 13l-4 24q-6 5-15-1-62-4-122 30z" />
        <path d="M46 79Q92 30 178 33q19 3 17 19" fill="none" />
        <path d="M71 145l86-27q9-2 17 1l68 25-92 36-73-24q-9-4-6-11z" />
        <path d="M71 148q-4 11 8 16l71 24 92-36v-8l-92 36-73-24z" fill="var(--art-side)" />
      </g>
      <path d="M67 84q22-19 45-24M138 53q14-3 25-2M88 148q22 1 34 8t26 6" fill="none" strokeWidth="1.5" />
      <rect x="220" y="103" width="104" height="182" rx="14" fill="var(--art-side)" />
      <rect x="227" y="110" width="90" height="168" rx="8" fill="var(--mint-soft)" />
      <g stroke="var(--brand)" fill="none" strokeWidth="3"><path d="M237 154v-13h13M294 141h13v13M237 208v13h13M294 221h13v-13" /></g>
      <g transform="translate(238 143) scale(.3)" fill="none" stroke="var(--ink)" strokeWidth="5">
        <path d="M46 79Q92 36 180 39q17 2 15 13l-4 24q-68-9-137 29zM71 145l86-27 85 26-92 36-79-35M60 90l16 72M158 65l5 70M82 162l-14 96M141 181l20 100M234 153l-6 70" />
      </g>
      <path d="M259 116h26M262 271h20" stroke="var(--ink)" />
      <Spark x={28} y={130} s={1.1} /><Spark x={345} y={80} s={0.85} />
    </svg>
  );
}
