function Field({ label, id, type = 'text', value, onChange, autoComplete }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs uppercase tracking-[0.2em] text-ash">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        dir="ltr"
        className="bg-night/60 border border-line px-4 py-3 text-bone rounded-crow transition-colors duration-300 focus:border-bone focus:outline-none"
      />
    </div>
  )
}

export default Field