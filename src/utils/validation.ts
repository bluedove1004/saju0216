import { isValid, parse } from 'date-fns';
import type { BirthInfo } from '../types';

export function validateBirthInfo(info: BirthInfo): string | null {
  if (info.year < 1900 || info.year > 2100) {
    return '연도는 1900~2100 사이여야 합니다.';
  }
  if (info.month < 1 || info.month > 12) {
    return '월은 1~12 사이여야 합니다.';
  }
  if (info.day < 1 || info.day > 31) {
    return '일은 1~31 사이여야 합니다.';
  }
  if (info.hour < 0 || info.hour > 23) {
    return '시는 0~23 사이여야 합니다.';
  }
  if (info.minute < 0 || info.minute > 59) {
    return '분은 0~59 사이여야 합니다.';
  }

  const dateStr = `${info.year}-${String(info.month).padStart(2, '0')}-${String(info.day).padStart(2, '0')}`;
  const parsed = parse(dateStr, 'yyyy-MM-dd', new Date());
  if (!isValid(parsed)) {
    return '유효하지 않은 날짜입니다.';
  }

  // Check if the parsed date matches the input (catches cases like Feb 30)
  if (
    parsed.getFullYear() !== info.year ||
    parsed.getMonth() + 1 !== info.month ||
    parsed.getDate() !== info.day
  ) {
    return '존재하지 않는 날짜입니다. (예: 2월 30일)';
  }

  return null;
}

export function validateApiKey(key: string): string | null {
  if (!key || key.trim().length === 0) {
    return 'API 키를 입력해주세요.';
  }
  if (key.trim().length < 10) {
    return 'API 키가 너무 짧습니다.';
  }
  return null;
}
