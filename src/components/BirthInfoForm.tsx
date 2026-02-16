import { useState } from 'react';
import type { BirthInfo } from '../types';

interface BirthInfoFormProps {
  onSubmit: (info: BirthInfo) => void;
  isLoading: boolean;
  hasApiKey: boolean;
}

const currentYear = new Date().getFullYear();

export default function BirthInfoForm({ onSubmit, isLoading, hasApiKey }: BirthInfoFormProps) {
  const [birthInfo, setBirthInfo] = useState<BirthInfo>({
    year: 1990,
    month: 1,
    day: 1,
    hour: 12,
    minute: 0,
    isLunar: false,
  });

  const handleChange = (field: keyof BirthInfo, value: number | boolean) => {
    setBirthInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(birthInfo);
  };

  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const selectClass =
    'bg-bg-secondary border border-border rounded-lg px-3 py-2.5 text-text-primary focus:outline-none focus:border-fortune-gold/50 transition-colors text-sm appearance-none cursor-pointer';

  return (
    <div className="bg-bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-xl">&#x1F4C5;</span>
        <h2 className="text-lg font-semibold">생년월일시 입력</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">년도</label>
            <select
              value={birthInfo.year}
              onChange={e => handleChange('year', Number(e.target.value))}
              className={`${selectClass} w-full`}
            >
              {years.map(y => (
                <option key={y} value={y}>{y}년</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">월</label>
            <select
              value={birthInfo.month}
              onChange={e => handleChange('month', Number(e.target.value))}
              className={`${selectClass} w-full`}
            >
              {months.map(m => (
                <option key={m} value={m}>{m}월</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">일</label>
            <select
              value={birthInfo.day}
              onChange={e => handleChange('day', Number(e.target.value))}
              className={`${selectClass} w-full`}
            >
              {days.map(d => (
                <option key={d} value={d}>{d}일</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">시</label>
            <select
              value={birthInfo.hour}
              onChange={e => handleChange('hour', Number(e.target.value))}
              className={`${selectClass} w-full`}
            >
              {hours.map(h => (
                <option key={h} value={h}>{String(h).padStart(2, '0')}시</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">분</label>
            <select
              value={birthInfo.minute}
              onChange={e => handleChange('minute', Number(e.target.value))}
              className={`${selectClass} w-full`}
            >
              {minutes.map(m => (
                <option key={m} value={m}>{String(m).padStart(2, '0')}분</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isLunar"
            checked={birthInfo.isLunar}
            onChange={e => handleChange('isLunar', e.target.checked)}
            className="w-4 h-4 rounded border-border accent-fortune-gold"
          />
          <label htmlFor="isLunar" className="text-sm text-text-secondary cursor-pointer">
            음력 (참고용으로 표시됩니다)
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || !hasApiKey}
          className="w-full py-3 bg-gradient-to-r from-fortune-gold to-amber-600 text-white rounded-lg font-semibold text-base hover:from-fortune-gold/90 hover:to-amber-600/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed animate-pulse-glow"
        >
          {isLoading ? '분석 중...' : !hasApiKey ? 'API 키를 먼저 입력하세요' : '&#x1F52E; 운세 보기'}
        </button>
      </form>
    </div>
  );
}
