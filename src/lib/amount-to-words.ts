import { moneyDecimals } from '@/lib/currency';
import { Currency } from '@/lib/types/order.type';
import { roundDecimal } from '@/lib/utils';

const digitWords = [
  'không',
  'một',
  'hai',
  'ba',
  'bốn',
  'năm',
  'sáu',
  'bảy',
  'tám',
  'chín',
];

// Group names repeat in a cycle of 3: "", "nghìn", "triệu", then "tỷ" is appended for every 3
// further groups ("tỷ", "nghìn tỷ", "triệu tỷ", "tỷ tỷ", ...).
const groupScaleWords = ['', 'nghìn', 'triệu'];

const currencyUnitWords: Record<Currency, string> = {
  [Currency.VND]: 'đồng',
  [Currency.USD]: 'đô la Mỹ',
};

// Reads one group of 3 digits (0-999). The highest non-zero group (`isLeadingGroup`) is read short,
// 5 reads "năm"; every later group is read in full, 5 reads "không trăm linh năm".
function readDigitGroup(value: number, isLeadingGroup: boolean): string {
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor((value % 100) / 10);
  const ones = value % 10;
  const words: string[] = [];

  if (hundreds > 0) {
    words.push(`${digitWords[hundreds]} trăm`);
  } else if (!isLeadingGroup) {
    words.push('không trăm');
  }

  if (tens === 0) {
    if (ones > 0) {
      const needsLinh = hundreds > 0 || !isLeadingGroup;
      words.push(needsLinh ? `linh ${digitWords[ones]}` : digitWords[ones]);
    }
  } else if (tens === 1) {
    words.push('mười');
    if (ones === 5) words.push('lăm');
    else if (ones > 0) words.push(digitWords[ones]);
  } else {
    words.push(`${digitWords[tens]} mươi`);
    if (ones === 1) words.push('mốt');
    else if (ones === 4) words.push('tư');
    else if (ones === 5) words.push('lăm');
    else if (ones > 0) words.push(digitWords[ones]);
  }

  return words.join(' ');
}

function readGroupScale(groupIndex: number): string {
  const billionWords = Array<string>(Math.floor(groupIndex / 3)).fill('tỷ');
  return [groupScaleWords[groupIndex % 3], ...billionWords]
    .filter(Boolean)
    .join(' ');
}

// Reads a non-negative integer from the highest group down; 0 reads "không".
function readInteger(value: number): string {
  if (value === 0) return digitWords[0];

  const groups: number[] = [];
  for (
    let remaining = value;
    remaining > 0;
    remaining = Math.floor(remaining / 1000)
  ) {
    groups.push(remaining % 1000);
  }

  const words: string[] = [];
  for (let groupIndex = groups.length - 1; groupIndex >= 0; groupIndex--) {
    const group = groups[groupIndex];
    if (group === 0) continue;

    const isLeadingGroup = words.length === 0;
    words.push(
      readDigitGroup(group, isLeadingGroup),
      readGroupScale(groupIndex),
    );
  }

  return words.filter(Boolean).join(' ');
}

// The part after "phẩy": every leading zero reads "không", the rest reads as one integer
// ("05" reads "không năm", "5678" reads "năm nghìn sáu trăm bảy mươi tám").
function readFraction(fractionDigits: string): string {
  const leadingZeros =
    fractionDigits.length - fractionDigits.replace(/^0+/, '').length;
  const leadingZeroWords = Array<string>(leadingZeros).fill(digitWords[0]);

  return [...leadingZeroWords, readInteger(Number(fractionDigits))].join(' ');
}

// Reads a money amount for an "in words" line: rounded to the currency's decimals (VND 2, USD 4),
// a whole amount ends with "chẵn.", a fractional one reads the decimals after "phẩy". The backend
// uses the same rules (`amount-to-words.ts`) so the screen and the printed voucher read alike.
export function amountToWords(amount: number, currency: Currency): string {
  const decimals = moneyDecimals(currency);
  // Round like the backend first: `toFixed` alone gives (1.005).toFixed(2) === "1.00".
  const absolute = roundDecimal(Math.abs(amount), decimals).toFixed(decimals);
  const [integerDigits, fractionDigits = ''] = absolute.split('.');
  const significantFraction = fractionDigits.replace(/0+$/, '');

  const words = [readInteger(Number(integerDigits))];
  if (significantFraction) {
    words.push('phẩy', readFraction(significantFraction));
  }
  words.push(currencyUnitWords[currency]);

  const sentence = words.join(' ');
  const ending = significantFraction ? '.' : ' chẵn.';
  const isNegative = amount < 0 && Number(absolute) > 0;

  return isNegative
    ? `Âm ${sentence}${ending}`
    : `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}${ending}`;
}
