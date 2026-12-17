 function Stat({ label, value }) {
  return (
    <div className="rounded-crow border border-line bg-surface p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-ash">{label}</p>
      <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
    </div>
  )
}

export default Stat