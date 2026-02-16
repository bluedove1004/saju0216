const API_KEY_STORAGE_KEY = 'saju_gemini_api_key';
const SAVED_RESULTS_KEY = 'saju_saved_results';

import type { SavedResult } from '../types';

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
  } catch {
    console.error('Failed to save API key to localStorage');
  }
}

export function loadApiKey(): string | null {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function removeApiKey(): void {
  try {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    console.error('Failed to remove API key from localStorage');
  }
}

export function saveResult(result: SavedResult): void {
  try {
    const existing = loadResults();
    existing.unshift(result);
    // Keep only last 10 results
    const trimmed = existing.slice(0, 10);
    localStorage.setItem(SAVED_RESULTS_KEY, JSON.stringify(trimmed));
  } catch {
    console.error('Failed to save result to localStorage');
  }
}

export function loadResults(): SavedResult[] {
  try {
    const data = localStorage.getItem(SAVED_RESULTS_KEY);
    if (!data) return [];
    return JSON.parse(data) as SavedResult[];
  } catch {
    return [];
  }
}
