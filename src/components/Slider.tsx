import React from 'react';
import { cn } from '@/src/lib/utils';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  suffix = '',
  prefix = '',
  className,
}) => {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</label>
        <div className="text-lg font-bold text-slate-900 font-display">
          {prefix}{value.toLocaleString()}{suffix}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer transition-all hover:bg-slate-300"
      />
      <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
        <span>{prefix}{min.toLocaleString()}{suffix}</span>
        <span>{prefix}{max.toLocaleString()}{suffix}</span>
      </div>
    </div>
  );
};
