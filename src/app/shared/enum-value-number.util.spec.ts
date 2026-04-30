import { MAX_SAFE_ENUM_VALUE, parseEnumValueNumber } from './enum-value-number.util';

describe('parseEnumValueNumber', () => {
  it('parses unsigned decimal enum values as numbers', () => {
    expect(parseEnumValueNumber('255', 8)).toEqual({ value: 255 });
  });

  it('rejects non-decimal enum values', () => {
    expect(parseEnumValueNumber('0xFF', 8).error).toContain('unsigned decimal integer');
  });

  it('rejects values outside the parent enum bit width', () => {
    expect(parseEnumValueNumber('256', 8).error).toContain("8-bit size");
  });

  it('rejects values JavaScript cannot safely represent', () => {
    expect(parseEnumValueNumber(String(MAX_SAFE_ENUM_VALUE + 1), 64).error).toContain(
      'cannot be safely edited',
    );
  });
});
