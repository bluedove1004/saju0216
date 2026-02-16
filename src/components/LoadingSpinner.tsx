export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-border animate-spin-slow"
          style={{ borderTopColor: 'var(--color-fortune-gold)' }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-3xl">
          &#x1F52E;
        </div>
      </div>
      <div className="text-center">
        <p className="text-lg font-medium text-text-primary mb-2">
          사주를 분석하고 있습니다...
        </p>
        <p className="text-sm text-text-secondary">
          AI가 팔자를 해석하는 중입니다. 잠시만 기다려주세요.
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full bg-fortune-gold"
            style={{
              animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
