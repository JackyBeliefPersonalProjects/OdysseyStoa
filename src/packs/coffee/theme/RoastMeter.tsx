/** Roast level as a row of beans, light to dark, with the level's name. */
export function RoastMeter({ value, options, label }: { value: string; options: { value: string; label: string }[]; label: string }) {
  const index = options.findIndex((o) => o.value === value)
  if (index < 0) return null
  return (
    <div className="rst-roast" role="img" aria-label={`${label}: ${options[index].label}`}>
      <span className="rst-roast-beans" aria-hidden>
        {options.map((o, i) => (
          <span key={o.value} className={`rst-bean${i <= index ? ' on' : ''}`} style={{ ['--level' as string]: i }} />
        ))}
      </span>
      <span className="rst-roast-label">{options[index].label}</span>
    </div>
  )
}
