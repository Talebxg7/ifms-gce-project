'use client';

export default function FilterChips({ options, selectedKey, onSelect }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((option) => {
        const isSelected = selectedKey === option.key;

        return (
          <button
            key={option.key}
            type="button"
            onClick={() => onSelect(option.key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              isSelected
                ? 'bg-gce text-white'
                : 'bg-white/10 text-blue-100 hover:bg-white/20'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
