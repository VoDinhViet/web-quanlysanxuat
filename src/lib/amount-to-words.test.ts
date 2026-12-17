import { describe, expect, it } from 'vitest';

import { amountToWords } from '@/lib/amount-to-words';
import { Currency } from '@/lib/types/order.type';

describe('amountToWords', () => {
  it('reads zero', () => {
    expect(amountToWords(0, Currency.VND)).toBe('Không đồng chẵn.');
  });

  it("reads a single digit without a leading 'linh'", () => {
    expect(amountToWords(5, Currency.VND)).toBe('Năm đồng chẵn.');
  });

  it("reads teens with 'mười' instead of 'một mươi'", () => {
    expect(amountToWords(11, Currency.VND)).toBe('Mười một đồng chẵn.');
    expect(amountToWords(15, Currency.VND)).toBe('Mười lăm đồng chẵn.');
  });

  it("applies the 'mốt'/'tư'/'lăm' tens exceptions", () => {
    expect(amountToWords(21, Currency.VND)).toBe('Hai mươi mốt đồng chẵn.');
    expect(amountToWords(24, Currency.VND)).toBe('Hai mươi tư đồng chẵn.');
    expect(amountToWords(25, Currency.VND)).toBe('Hai mươi lăm đồng chẵn.');
  });

  it('reads a round hundred without a trailing zero', () => {
    expect(amountToWords(100, Currency.VND)).toBe('Một trăm đồng chẵn.');
  });

  it("inserts 'linh' before a bare ones digit within a hundred", () => {
    expect(amountToWords(105, Currency.VND)).toBe(
      'Một trăm linh năm đồng chẵn.',
    );
  });

  it('skips a zero group in the middle without saying it', () => {
    expect(amountToWords(1000000, Currency.VND)).toBe('Một triệu đồng chẵn.');
  });

  it("fills 'không trăm' for a non-leading group that has no hundreds", () => {
    expect(amountToWords(1005, Currency.VND)).toBe(
      'Một nghìn không trăm linh năm đồng chẵn.',
    );
    expect(amountToWords(1000005, Currency.VND)).toBe(
      'Một triệu không trăm linh năm đồng chẵn.',
    );
  });

  it('reads a realistic payment request amount', () => {
    expect(amountToWords(152400000, Currency.VND)).toBe(
      'Một trăm năm mươi hai triệu bốn trăm nghìn đồng chẵn.',
    );
  });

  it("reads the decimals after 'phẩy', zeros first", () => {
    expect(amountToWords(999.6, Currency.VND)).toBe(
      'Chín trăm chín mươi chín phẩy sáu đồng.',
    );
    expect(amountToWords(1500000.05, Currency.VND)).toBe(
      'Một triệu năm trăm nghìn phẩy không năm đồng.',
    );
  });

  it('reads USD with up to 4 decimals', () => {
    expect(amountToWords(1234.5678, Currency.USD)).toBe(
      'Một nghìn hai trăm ba mươi tư phẩy năm nghìn sáu trăm bảy mươi tám đô la Mỹ.',
    );
    expect(amountToWords(1200, Currency.USD)).toBe(
      'Một nghìn hai trăm đô la Mỹ chẵn.',
    );
  });

  it("prefixes a negative amount with 'Âm'", () => {
    expect(amountToWords(-1000, Currency.VND)).toBe('Âm một nghìn đồng chẵn.');
  });
});
