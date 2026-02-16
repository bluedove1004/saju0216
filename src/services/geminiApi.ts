import axios from 'axios';
import type { BirthInfo, FortuneResult } from '../types';

const API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const API_TIMEOUT = 60000; // 60 seconds
const MAX_RETRIES = 3;

/**
 * Gemini API 키 유효성 검증
 * 간단한 테스트 요청을 보내 키가 유효한지 확인
 */
export async function verifyApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await axios.post(
      API_BASE_URL,
      {
        contents: [{ parts: [{ text: '안녕하세요' }] }],
      },
      {
        headers: { 'Content-Type': 'application/json' },
        params: { key: apiKey },
        timeout: 15000,
      }
    );
    return response.status === 200;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 400) {
      // 400 can mean the key is valid but request was bad - still means key works
      return true;
    }
    return false;
  }
}

function buildPrompt(birthInfo: BirthInfo, palja: string): string {
  const currentYear = new Date().getFullYear();

  return `당신은 40년 경력의 저명한 사주 명리학 전문가입니다.
깊이 있고 실용적인 조언을 제공하는 것으로 유명합니다.

[기본 정보]
- 생년월일시: ${birthInfo.year}년 ${birthInfo.month}월 ${birthInfo.day}일 ${birthInfo.hour}시 ${birthInfo.minute}분
- 사주 팔자: ${palja}

[분석 요청]
다음 각 항목을 **구체적이고 상세하게** 분석해주세요.
각 항목은 최소 300자 이상으로 작성하며, 일반적인 내용이 아닌 이 사주만의 특징을 강조해주세요.

반드시 아래의 정확한 구분자 형식을 사용하여 각 섹션을 시작해주세요:

===재산운===
재물을 모으는 능력과 방식, 투자/재테크 성향 및 조언, 돈이 들어오는 시기와 방법, 주의해야 할 재정적 위험, 노후 재산 전망을 상세히 분석해주세요.

===연애운===
연애 스타일과 이상형, 배우자운과 결혼 시기, 인연을 만나는 장소/방법, 연애에서 주의할 점, 현재 연애 상황에 대한 조언을 상세히 분석해주세요.

===사업운===
적합한 직업과 분야, 창업 vs 직장생활 적성, 승진/이직 시기, 사업 파트너십 조언, 커리어 발전 전략을 상세히 분석해주세요.

===건강운===
선천적으로 약한 장기/부위, 조심해야 할 질병, 건강 관리 방법, 주의해야 할 시기, 장수 및 건강한 노년 조언을 상세히 분석해주세요.

===종합운세===
올해(${currentYear}년) 전체 운세, 내년 전망, 인생의 전환점이 될 시기, 전반적인 삶의 조언, 행운을 부르는 방법을 상세히 분석해주세요.

[출력 형식]
각 항목을 명확히 구분하고, 읽기 쉽게 문단을 나누어 작성해주세요.
긍정적이면서도 현실적인 조언을 제공하고, 막연한 표현보다는 구체적인 가이드를 제시해주세요.`;
}

function parseFortuneResult(text: string): FortuneResult {
  const sections: Record<string, string> = {
    wealth: '',
    love: '',
    career: '',
    health: '',
    overall: '',
  };

  const markers = [
    { key: 'wealth', marker: '===재산운===' },
    { key: 'love', marker: '===연애운===' },
    { key: 'career', marker: '===사업운===' },
    { key: 'health', marker: '===건강운===' },
    { key: 'overall', marker: '===종합운세===' },
  ];

  for (let i = 0; i < markers.length; i++) {
    const startIdx = text.indexOf(markers[i].marker);
    if (startIdx === -1) continue;

    const contentStart = startIdx + markers[i].marker.length;
    let contentEnd = text.length;

    // Find the next marker
    for (let j = i + 1; j < markers.length; j++) {
      const nextIdx = text.indexOf(markers[j].marker);
      if (nextIdx !== -1) {
        contentEnd = nextIdx;
        break;
      }
    }

    sections[markers[i].key] = text.slice(contentStart, contentEnd).trim();
  }

  // If parsing failed, put everything in the first non-empty section
  const hasContent = Object.values(sections).some(v => v.length > 0);
  if (!hasContent) {
    // Try splitting by common patterns
    const fallbackSections = text.split(/(?=(?:재산운|재물운|💰|연애운|애정운|❤️|사업운|직장운|💼|건강운|🏥|종합운세|🌟))/);
    if (fallbackSections.length >= 5) {
      sections.wealth = fallbackSections[1]?.trim() || '';
      sections.love = fallbackSections[2]?.trim() || '';
      sections.career = fallbackSections[3]?.trim() || '';
      sections.health = fallbackSections[4]?.trim() || '';
      sections.overall = fallbackSections.slice(5).join('\n').trim() || '';
    } else {
      // Last resort: put everything in overall
      sections.overall = text;
    }
  }

  return {
    wealth: sections.wealth || '분석 결과를 파싱할 수 없습니다.',
    love: sections.love || '분석 결과를 파싱할 수 없습니다.',
    career: sections.career || '분석 결과를 파싱할 수 없습니다.',
    health: sections.health || '분석 결과를 파싱할 수 없습니다.',
    overall: sections.overall || '분석 결과를 파싱할 수 없습니다.',
    raw: text,
  };
}

/**
 * Gemini API를 통한 사주 분석
 * 실패 시 지수 백오프 전략으로 재시도
 */
export async function analyzeSaju(
  apiKey: string,
  birthInfo: BirthInfo,
  palja: string
): Promise<FortuneResult> {
  const prompt = buildPrompt(birthInfo, palja);

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const response = await axios.post(
        API_BASE_URL,
        {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 8192,
          },
        },
        {
          headers: { 'Content-Type': 'application/json' },
          params: { key: apiKey },
          timeout: API_TIMEOUT,
        }
      );

      const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('API 응답에서 텍스트를 찾을 수 없습니다.');
      }

      return parseFortuneResult(text);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        // Don't retry on auth errors or bad requests
        if (status === 401 || status === 403) {
          throw new Error('API 키가 유효하지 않습니다. 키를 확인해주세요.');
        }
        if (status === 400) {
          throw new Error('잘못된 요청입니다. 입력 정보를 확인해주세요.');
        }
      }

      // Exponential backoff: 2s, 4s, 8s
      if (attempt < MAX_RETRIES - 1) {
        const delay = Math.pow(2, attempt + 1) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('알 수 없는 오류가 발생했습니다.');
}
