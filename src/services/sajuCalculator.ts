import type { BirthInfo, PaljaDisplay } from '../types';

/**
 * 천간(天干) - 10 Heavenly Stems
 * 갑(甲), 을(乙), 병(丙), 정(丁), 무(戊), 기(己), 경(庚), 신(辛), 임(壬), 계(癸)
 */
const CHEONGAN_KR = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'] as const;
const CHEONGAN_HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;

/**
 * 지지(地支) - 12 Earthly Branches
 * 자(子), 축(丑), 인(寅), 묘(卯), 진(辰), 사(巳), 오(午), 미(未), 신(申), 유(酉), 술(戌), 해(亥)
 */
const JIJI_KR = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'] as const;
const JIJI_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

/**
 * 24절기 기반 월주 계산을 위한 절기 날짜 (양력 기준 근사값)
 * 입춘(2월), 경칩(3월), 청명(4월), 입하(5월), 망종(6월), 소서(7월),
 * 입추(8월), 백로(9월), 한로(10월), 입동(11월), 대설(12월), 소한(1월)
 */
const JEOLGI_DAYS = [
  { month: 2, day: 4 },   // 입춘 (인월 시작)
  { month: 3, day: 6 },   // 경칩 (묘월 시작)
  { month: 4, day: 5 },   // 청명 (진월 시작)
  { month: 5, day: 6 },   // 입하 (사월 시작)
  { month: 6, day: 6 },   // 망종 (오월 시작)
  { month: 7, day: 7 },   // 소서 (미월 시작)
  { month: 8, day: 7 },   // 입추 (신월 시작)
  { month: 9, day: 8 },   // 백로 (유월 시작)
  { month: 10, day: 8 },  // 한로 (술월 시작)
  { month: 11, day: 7 },  // 입동 (해월 시작)
  { month: 12, day: 7 },  // 대설 (자월 시작)
  { month: 1, day: 6 },   // 소한 (축월 시작)
];

/**
 * 년주(年柱) 계산
 * 입춘 기준으로 년도가 바뀜. 입춘 이전이면 전년도로 계산.
 * 천간: (년도 - 4) % 10
 * 지지: (년도 - 4) % 12
 */
function calculateYearPillar(year: number, month: number, day: number): { gan: number; ji: number } {
  // 입춘(2월 4일) 이전이면 전년도
  let effectiveYear = year;
  if (month < 2 || (month === 2 && day < 4)) {
    effectiveYear = year - 1;
  }

  const gan = (effectiveYear - 4) % 10;
  const ji = (effectiveYear - 4) % 12;

  return {
    gan: gan < 0 ? gan + 10 : gan,
    ji: ji < 0 ? ji + 12 : ji,
  };
}

/**
 * 월주(月柱) 계산
 * 절기를 기준으로 월이 바뀜.
 * 월의 천간은 년간에 따라 결정됨 (년간 * 2 + 월지지 인덱스) % 10
 */
function calculateMonthPillar(_year: number, month: number, day: number, yearGan: number): { gan: number; ji: number } {
  // 절기 기준 월 계산 (인월=0, 묘월=1, ..., 축월=11)
  let monthIndex = 0;

  // 해당 날짜가 어느 절기 구간에 속하는지 판단
  for (let i = 0; i < JEOLGI_DAYS.length; i++) {
    const jeolgi = JEOLGI_DAYS[i];
    const nextJeolgi = JEOLGI_DAYS[(i + 1) % JEOLGI_DAYS.length];

    if (month === jeolgi.month && day >= jeolgi.day) {
      monthIndex = i;
    } else if (month === nextJeolgi.month && day < nextJeolgi.day) {
      // Still in the previous month's jeolgi period
      monthIndex = i;
    }
  }

  // Simplified: determine month index from solar month
  if (month === 1 && day < 6) {
    monthIndex = 11; // 축월
  } else if (month === 1 || (month === 2 && day < 4)) {
    monthIndex = 11; // 축월
  } else if (month === 2 || (month === 3 && day < 6)) {
    monthIndex = 0;  // 인월
  } else if (month === 3 || (month === 4 && day < 5)) {
    monthIndex = 1;  // 묘월
  } else if (month === 4 || (month === 5 && day < 6)) {
    monthIndex = 2;  // 진월
  } else if (month === 5 || (month === 6 && day < 6)) {
    monthIndex = 3;  // 사월
  } else if (month === 6 || (month === 7 && day < 7)) {
    monthIndex = 4;  // 오월
  } else if (month === 7 || (month === 8 && day < 7)) {
    monthIndex = 5;  // 미월
  } else if (month === 8 || (month === 9 && day < 8)) {
    monthIndex = 6;  // 신월
  } else if (month === 9 || (month === 10 && day < 8)) {
    monthIndex = 7;  // 유월
  } else if (month === 10 || (month === 11 && day < 7)) {
    monthIndex = 8;  // 술월
  } else if (month === 11 || (month === 12 && day < 7)) {
    monthIndex = 9;  // 해월
  } else {
    monthIndex = 10; // 자월
  }

  // 지지: 인(2)부터 시작
  const ji = (monthIndex + 2) % 12;

  // 월간 계산: 년간에 따른 월간 공식
  // 갑/기년 → 병인월, 을/경년 → 무인월, 병/신년 → 경인월, 정/임년 → 임인월, 무/계년 → 갑인월
  const yearGanGroup = yearGan % 5;
  const monthGanBase = (yearGanGroup * 2 + 2) % 10;
  const gan = (monthGanBase + monthIndex) % 10;

  return { gan, ji };
}

/**
 * 일주(日柱) 계산
 * 1900년 1월 1일 = 갑자일 기준으로 계산
 * 율리우스일 기반 계산
 */
function calculateDayPillar(year: number, month: number, day: number): { gan: number; ji: number } {
  // 그레고리력 → 율리우스일 변환 (간소화된 공식)
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4)
    - Math.floor(y / 100) + Math.floor(y / 400) - 32045;

  // 1900년 1월 1일의 율리우스일 = 2415021, 이 날은 경자(庚子)일
  // 갑자일 기준으로 오프셋: 경(6)자(0) → 6일 전이 갑자
  const baseJdn = 2415021;
  const offset = jdn - baseJdn;

  // 경자일에서의 간지 오프셋
  // 경 = 6 (천간), 자 = 0 (지지)
  const ganOffset = (offset + 6) % 10;
  const jiOffset = (offset + 0) % 12;

  return {
    gan: ganOffset < 0 ? ganOffset + 10 : ganOffset,
    ji: jiOffset < 0 ? jiOffset + 12 : jiOffset,
  };
}

/**
 * 시주(時柱) 계산
 * 시간을 지지로 변환 (2시간 간격)
 * 일간에 따라 시간의 천간이 결정됨
 */
function calculateHourPillar(hour: number, dayGan: number): { gan: number; ji: number } {
  // 시간 → 지지 매핑 (2시간 단위)
  // 자시(23-01), 축시(01-03), 인시(03-05), 묘시(05-07),
  // 진시(07-09), 사시(09-11), 오시(11-13), 미시(13-15),
  // 신시(15-17), 유시(17-19), 술시(19-21), 해시(21-23)
  let jiIndex: number;
  if (hour === 23 || hour === 0) {
    jiIndex = 0;  // 자시
  } else {
    jiIndex = Math.floor((hour + 1) / 2);
  }

  // 시간의 천간 계산
  // 일간에 따른 시간 천간 기준
  // 갑/기일 → 갑자시, 을/경일 → 병자시, 병/신일 → 무자시, 정/임일 → 경자시, 무/계일 → 임자시
  const dayGanGroup = dayGan % 5;
  const hourGanBase = (dayGanGroup * 2) % 10;
  const gan = (hourGanBase + jiIndex) % 10;

  return { gan, ji: jiIndex };
}

/**
 * 사주 팔자 계산 메인 함수
 */
export function calculatePalja(birthInfo: BirthInfo): PaljaDisplay {
  const { year, month, day, hour } = birthInfo;

  const yearPillar = calculateYearPillar(year, month, day);
  const monthPillar = calculateMonthPillar(year, month, day, yearPillar.gan);
  const dayPillar = calculateDayPillar(year, month, day);
  const hourPillar = calculateHourPillar(hour, dayPillar.gan);

  const format = (gan: number, ji: number): string => {
    return `${CHEONGAN_HAN[gan]}${JIJI_HAN[ji]}(${CHEONGAN_KR[gan]}${JIJI_KR[ji]})`;
  };

  const yearStr = format(yearPillar.gan, yearPillar.ji);
  const monthStr = format(monthPillar.gan, monthPillar.ji);
  const dayStr = format(dayPillar.gan, dayPillar.ji);
  const hourStr = format(hourPillar.gan, hourPillar.ji);

  return {
    year: `${yearStr}년`,
    month: `${monthStr}월`,
    day: `${dayStr}일`,
    hour: `${hourStr}시`,
    full: `${yearStr}년 ${monthStr}월 ${dayStr}일 ${hourStr}시`,
  };
}
