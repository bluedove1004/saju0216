import { useState } from 'react';

interface FortuneSectionProps {
  icon: string;
  title: string;
  content: string;
  color: string;
  defaultOpen?: boolean;
  delay?: number;
}

export default function FortuneSection({
  icon,
  title,
  content,
  color,
  defaultOpen = false,
  delay = 0,
}: FortuneSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      className="animate-fade-in rounded-xl border overflow-hidden transition-all"
      style={{
        animationDelay: `${delay}ms`,
        borderColor: isOpen ? color : 'var(--color-border)',
        backgroundColor: isOpen ? `${color}08` : 'var(--color-bg-card)',
      }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
            style={{ backgroundColor: `${color}20` }}
          >
            {icon}
          </span>
          <h3 className="text-base font-semibold">{title}</h3>
        </div>
        <span
          className="text-text-secondary transition-transform duration-200"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          &#x25BC;
        </span>
      </button>

      {isOpen && (
        <div className="px-4 pb-4">
          <div className="h-px mb-4" style={{ backgroundColor: `${color}30` }} />
          <div className="text-sm text-text-primary/90 leading-7 whitespace-pre-wrap">
            {content.split('\n').map((line, i) => {
              const trimmed = line.trim();
              if (!trimmed) return <br key={i} />;

              // Bold markdown-style text
              const boldified = trimmed.replace(
                /\*\*(.*?)\*\*/g,
                '<strong>$1</strong>'
              );

              return (
                <p
                  key={i}
                  className="mb-2"
                  dangerouslySetInnerHTML={{ __html: boldified }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
