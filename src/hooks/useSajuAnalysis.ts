import { useState, useCallback } from 'react';
import type { BirthInfo, AnalysisState, PaljaDisplay } from '../types';
import { calculatePalja } from '../services/sajuCalculator';
import { analyzeSaju } from '../services/geminiApi';
import { validateBirthInfo } from '../utils/validation';
import { saveResult } from '../utils/storage';

export function useSajuAnalysis(apiKey: string) {
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    result: null,
    paljaDisplay: null,
  });

  const analyze = useCallback(async (birthInfo: BirthInfo) => {
    // Validate input
    const validationError = validateBirthInfo(birthInfo);
    if (validationError) {
      setState(prev => ({ ...prev, error: validationError }));
      return;
    }

    if (!apiKey) {
      setState(prev => ({ ...prev, error: 'API 키를 먼저 입력해주세요.' }));
      return;
    }

    setState({ isLoading: true, error: null, result: null, paljaDisplay: null });

    try {
      // Calculate Palja
      const paljaDisplay: PaljaDisplay = calculatePalja(birthInfo);

      setState(prev => ({ ...prev, paljaDisplay }));

      // Call Gemini API
      const result = await analyzeSaju(apiKey, birthInfo, paljaDisplay.full);

      setState({
        isLoading: false,
        error: null,
        result,
        paljaDisplay,
      });

      // Save result
      saveResult({
        id: Date.now().toString(),
        birthInfo,
        paljaDisplay,
        result,
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: message,
      }));
    }
  }, [apiKey]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null, result: null, paljaDisplay: null });
  }, []);

  return {
    ...state,
    analyze,
    clearError,
    reset,
  };
}
