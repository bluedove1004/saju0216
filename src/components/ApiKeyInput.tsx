import { useState, useEffect } from 'react';
import { loadApiKey, saveApiKey, removeApiKey } from '../utils/storage';
import { validateApiKey } from '../utils/validation';
import { verifyApiKey } from '../services/geminiApi';

interface ApiKeyInputProps {
  onApiKeyChange: (key: string) => void;
}

export default function ApiKeyInput({ onApiKeyChange }: ApiKeyInputProps) {
  const [inputKey, setInputKey] = useState('');
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const stored = loadApiKey();
    if (stored) {
      setSavedKey(stored);
      onApiKeyChange(stored);
      setIsExpanded(false);
    }
  }, [onApiKeyChange]);

  const handleSave = async () => {
    const error = validateApiKey(inputKey);
    if (error) {
      setMessage({ type: 'error', text: error });
      return;
    }

    setIsVerifying(true);
    setMessage(null);

    try {
      const isValid = await verifyApiKey(inputKey.trim());
      if (isValid) {
        const key = inputKey.trim();
        saveApiKey(key);
        setSavedKey(key);
        onApiKeyChange(key);
        setMessage({ type: 'success', text: 'API 키가 저장되었습니다.' });
        setIsExpanded(false);
        setInputKey('');
      } else {
        setMessage({ type: 'error', text: 'API 키가 유효하지 않습니다. 확인 후 다시 입력해주세요.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'API 키 검증 중 오류가 발생했습니다.' });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRemove = () => {
    removeApiKey();
    setSavedKey(null);
    onApiKeyChange('');
    setIsExpanded(true);
    setMessage(null);
  };

  return (
    <div className="bg-bg-card rounded-xl border border-border p-5">
      <div
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">&#x1F511;</span>
          <h2 className="text-lg font-semibold">Gemini API 키</h2>
          {savedKey && !isExpanded && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-fortune-green/20 text-fortune-green">
              연결됨
            </span>
          )}
        </div>
        <span className="text-text-secondary text-sm">
          {isExpanded ? '▲' : '▼'}
        </span>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-3">
          {savedKey ? (
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-bg-secondary rounded-lg px-4 py-2.5 text-text-secondary text-sm font-mono">
                {savedKey.slice(0, 8)}{'•'.repeat(20)}{savedKey.slice(-4)}
              </div>
              <button
                onClick={handleRemove}
                className="px-4 py-2.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
              >
                삭제
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <input
                type="password"
                value={inputKey}
                onChange={e => setInputKey(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
                placeholder="Gemini API 키를 입력하세요..."
                className="flex-1 bg-bg-secondary border border-border rounded-lg px-4 py-2.5 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-fortune-gold/50 transition-colors text-sm"
              />
              <button
                onClick={handleSave}
                disabled={isVerifying}
                className="px-5 py-2.5 bg-fortune-gold/20 text-fortune-gold rounded-lg hover:bg-fortune-gold/30 transition-colors disabled:opacity-50 text-sm font-medium whitespace-nowrap"
              >
                {isVerifying ? '검증 중...' : '저장'}
              </button>
            </div>
          )}

          {message && (
            <p className={`text-sm ${message.type === 'error' ? 'text-red-400' : 'text-fortune-green'}`}>
              {message.text}
            </p>
          )}

          <p className="text-xs text-text-secondary">
            API 키는 브라우저에 로컬 저장됩니다.{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-fortune-blue hover:underline"
            >
              Google AI Studio에서 키 발급
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
