import yaml from 'js-yaml';

/**
 * Shared "paste your data, we'll figure out the format" helper used by every
 * bulk-import modal. Tries JSON first (strictest / most common), falls back to
 * YAML if the input shows block-style indicators.
 *
 * Returns null when the input isn't a structured object/array — the caller
 * decides whether to fall back to CSV/TSV or bail with a parse error.
 */

export type StructuredFormat = 'json' | 'yaml';

export interface StructuredParseResult {
  items: any[];
  format: StructuredFormat;
}

export function tryParseStructured(rawText: string): StructuredParseResult | null {
  const text = rawText.trim();
  if (!text) return null;

  // 1) JSON — cheap, strict, unambiguous. No YAML ambiguity when JSON parses.
  try {
    const parsed = JSON.parse(text);
    if (parsed === null || typeof parsed !== 'object') return null;
    return { items: Array.isArray(parsed) ? parsed : [parsed], format: 'json' };
  } catch {
    /* fall through */
  }

  // 2) YAML — only attempt when the input actually looks like YAML, otherwise
  //    a bare CSV line like `0xA1, NAME, "Label"` coerces to a scalar string.
  //    Markers: any line starts with `- ` (sequence) or has `: ` (mapping).
  if (!hasYamlStructure(text)) return null;
  try {
    const parsed = yaml.load(text);
    if (parsed === null || typeof parsed !== 'object') return null;
    return { items: Array.isArray(parsed) ? parsed : [parsed], format: 'yaml' };
  } catch {
    return null;
  }
}

function hasYamlStructure(text: string): boolean {
  // Multiline regex: `^\s*-\s` matches "- item" sequences; `:\s` matches
  // "key: value" mappings. Either signals YAML-like structure.
  return /^\s*-\s/m.test(text) || /:\s/m.test(text);
}
