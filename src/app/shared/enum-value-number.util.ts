export const MAX_SAFE_ENUM_VALUE = Number.MAX_SAFE_INTEGER;
export const MAX_UINT64_TEXT = '18446744073709551615';

const MAX_SAFE_ENUM_VALUE_BIGINT = BigInt(MAX_SAFE_ENUM_VALUE);
const MAX_UINT64 = BigInt(MAX_UINT64_TEXT);

export interface ParsedEnumValueNumber {
  value?: number;
  error?: string;
}

export function parseEnumValueNumber(
  raw: unknown,
  enumSize?: number | null,
): ParsedEnumValueNumber {
  const text = String(raw ?? '').trim();
  if (!text) return { error: 'Enum value is required' };
  if (!/^\d+$/.test(text)) {
    return { error: '🚨 Enum value must be an unsigned decimal integer 🚨' };
  }

  const value = BigInt(text);
  if (value > MAX_UINT64) {
    return { error: '🚨 Enum value must be 0 through ${MAX_UINT64_TEXT} 🚨' };
  }

  const enumMax = enumSizeMax(enumSize);
  if (enumMax != null && value > enumMax) {
    return {
      error: '🚨 Enum value must be 0 through ${enumMax.toString()} for this enum\'s ${enumSize}-bit size 🚨',
    };
  }

  if (value > MAX_SAFE_ENUM_VALUE_BIGINT) {
    return {
      error: '🚨 Enum values above ${MAX_SAFE_ENUM_VALUE} cannot be safely edited in this browser 🚨',
    };
  }

  return { value: Number(value) };
}

export function enumValuePrecisionTitle(value: number): string | null {
  return Number.isSafeInteger(value)
    ? null
    : '🚨 This value exceeds Number.MAX_SAFE_INTEGER and may have been rounded by browser JSON parsing. 🚨';
}

function enumSizeMax(enumSize?: number | null): bigint | null {
  if (enumSize == null || !Number.isInteger(enumSize) || enumSize < 1 || enumSize > 64) {
    return null;
  }

  return (1n << BigInt(enumSize)) - 1n;
}
