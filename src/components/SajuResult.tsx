import type { FortuneResult, PaljaDisplay, BirthInfo } from '../types';
import FortuneSection from './FortuneSection';

interface SajuResultProps {
  result: FortuneResult;
  paljaDisplay: PaljaDisplay;
  birthInfo: BirthInfo;
  onReset: () => void;
}

const FORTUNE_SECTIONS = [
  { key: 'wealth' as const, icon: '\u{1F4B0}', title: '재산운 (재물운)', color: '#D4AF37' },
  { key: 'love' as const, icon: '\u2764\uFE0F', title: '연애운 (애정운)', color: '#FF6B9D' },
  { key: 'career' as const, icon: '\u{1F4BC}', title: '사업운 (직장운)', color: '#4A90E2' },
  { key: 'health' as const, icon: '\u{1F3E5}', title: '건강운', color: '#50C878' },
  { key: 'overall' as const, icon: '\u{1F31F}', title: '종합운세', color: '#9B59B6' },
];

export default function SajuResult({ result, paljaDisplay, birthInfo, onReset }: SajuResultProps) {
  return (
    <div className="space-y-4">
      {/* Personal Info Card */}
      <div className="bg-bg-card rounded-xl border border-fortune-gold/30 p-5 animate-fade-in">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">&#x1F3B4;</span>
          <h2 className="text-lg font-semibold">사주 팔자</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-bg-secondary rounded-lg p-3 text-center">
            <p className="text-xs text-text-secondary mb-1">생년월일시</p>
            <p className="text-sm font-medium">
              {birthInfo.year}년 {birthInfo.month}월 {birthInfo.day}일{' '}
              {String(birthInfo.hour).padStart(2, '0')}:{String(birthInfo.minute).padStart(2, '0')}
            </p>
            {birthInfo.isLunar && (
              <span className="text-xs text-fortune-gold mt-1 inline-block">(음력)</span>
            )}
          </div>
          <div className="bg-bg-secondary rounded-lg p-3 text-center">
            <p className="text-xs text-text-secondary mb-1">달력 구분</p>
            <p className="text-sm font-medium">{birthInfo.isLunar ? '음력' : '양력'}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { label: '년주', value: paljaDisplay.year },
            { label: '월주', value: paljaDisplay.month },
            { label: '일주', value: paljaDisplay.day },
            { label: '시주', value: paljaDisplay.hour },
          ].map(pillar => (
            <div
              key={pillar.label}
              className="bg-gradient-to-b from-fortune-gold/10 to-transparent border border-fortune-gold/20 rounded-lg p-3 text-center"
            >
              <p className="text-xs text-fortune-gold mb-1">{pillar.label}</p>
              <p className="text-sm font-bold">{pillar.value.replace(/[년월일시]$/, '')}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fortune Sections */}
      {FORTUNE_SECTIONS.map((section, index) => (
        <FortuneSection
          key={section.key}
          icon={section.icon}
          title={section.title}
          content={result[section.key]}
          color={section.color}
          defaultOpen={index === 0}
          delay={index * 100}
        />
      ))}

      {/* Reset Button */}
      <div className="flex justify-center pt-4">
        <button
          onClick={onReset}
          className="px-6 py-2.5 bg-bg-card border border-border rounded-lg text-text-secondary hover:text-text-primary hover:border-fortune-gold/50 transition-colors text-sm"
        >
          &#x1F504; 다시 분석하기
        </button>
      </div>
    </div>
  );
}
