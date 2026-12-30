import { CATEGORY_ICONS } from '../../lib/icons';

interface IconPickerProps {
  value: string;
  color: string;
  onChange: (iconId: string) => void;
}

export function IconPicker({ value, color, onChange }: IconPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1">
      {CATEGORY_ICONS.map(({ id, label, icon: Icon }) => {
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            onClick={() => onChange(id)}
            className={`flex items-center justify-center h-10 rounded-xl border transition-[transform,background-color] duration-150 ${
              selected
                ? 'ring-2 ring-offset-1 ring-offset-white dark:ring-offset-slate-900 scale-105'
                : 'border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            style={
              selected
                ? {
                    backgroundColor: `${color}22`,
                    borderColor: color,
                    color,
                    boxShadow: `0 0 0 2px ${color}44`,
                  }
                : undefined
            }
          >
            <Icon size={18} strokeWidth={2} />
          </button>
        );
      })}
    </div>
  );
}
