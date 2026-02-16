import { useState, useCallback } from 'react';
import ApiKeyInput from './components/ApiKeyInput';
import BirthInfoForm from './components/BirthInfoForm';
import SajuResult from './components/SajuResult';
import LoadingSpinner from './components/LoadingSpinner';
import { useSajuAnalysis } from './hooks/useSajuAnalysis';
import type { BirthInfo } from './types';

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const { isLoading, error, result, paljaDisplay, analyze, clearError, reset } = useSajuAnalysis(apiKey);
  const [submittedBirthInfo, setSubmittedBirthInfo] = useState<BirthInfo | null>(null);

  const handleApiKeyChange = useCallback((key: string) => {
    setApiKey(key);
  }, []);

  const handleSubmit = (birthInfo: BirthInfo) => {
    setSubmittedBirthInfo(birthInfo);
    clearError();
    analyze(birthInfo);
  };

  const handleReset = () => {
    reset();
    setSubmittedBirthInfo(null);
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="border-b border-border bg-bg-secondary/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <span className="text-2xl">&#x1F52E;</span>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-fortune-gold to-amber-400 bg-clip-text text-transparent">
              AI 사주 운세 분석
            </h1>
            <p className="text-xs text-text-secondary">
              Gemini AI 기반 사주 명리학 분석
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        {/* API Key Section */}
        <ApiKeyInput onApiKeyChange={handleApiKeyChange} />

        {/* Show form or results */}
        {!result ? (
          <>
            <BirthInfoForm
              onSubmit={handleSubmit}
              isLoading={isLoading}
              hasApiKey={!!apiKey}
            />

            {/* Loading State */}
            {isLoading && <LoadingSpinner />}

            {/* Error State */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 animate-fade-in">
                <div className="flex items-start gap-3">
                  <span className="text-xl mt-0.5">&#x26A0;&#xFE0F;</span>
                  <div className="flex-1">
                    <p className="text-red-400 text-sm font-medium mb-1">오류가 발생했습니다</p>
                    <p className="text-red-400/80 text-sm">{error}</p>
                  </div>
                </div>
                <button
                  onClick={() => submittedBirthInfo && handleSubmit(submittedBirthInfo)}
                  className="mt-3 w-full py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                >
                  &#x1F504; 다시 시도
                </button>
              </div>
            )}
          </>
        ) : (
          paljaDisplay && submittedBirthInfo && (
            <SajuResult
              result={result}
              paljaDisplay={paljaDisplay}
              birthInfo={submittedBirthInfo}
              onReset={handleReset}
            />
          )
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6">
        <p className="text-center text-xs text-text-secondary">
          이 서비스는 오락 목적으로 제공됩니다. 사주 분석 결과는 참고용이며, 중요한 결정에 의존하지 마세요.
        </p>
      </footer>
    </div>
  );
}
