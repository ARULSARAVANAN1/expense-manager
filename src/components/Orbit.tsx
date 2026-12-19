// A decorative guilloché engraving, independent of financial data.
export default function Orbit() {
  return <svg className="orbit" viewBox="-160 -120 320 240" aria-hidden="true">
    <g transform="rotate(-24) scale(1 .74)" stroke="currentColor" strokeWidth=".95" fill="none">
      {Array.from({length: 96}, (_, i) => <ellipse key={i} rx="55" ry="78" cx="84"
        transform={`rotate(${i * 3.75}) rotate(${i * 1.875} 84 0)`} />)}
    </g>
    <circle cx="103" cy="-65" r="14" fill="#c6ef53"/>
  </svg>;
}
