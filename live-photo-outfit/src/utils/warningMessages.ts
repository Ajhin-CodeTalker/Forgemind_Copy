/** Map AI warnings to plain user-friendly text */
export function mapWarningMessage(warning: string): string {
  const mappings: Record<string, string> = {
    'segmentation has no glove class':
      'Gloves can\'t be detected from the picture.',
    'hand regions can include skin':
      'Hands may show skin or sleeves. Please check.',
    'slot mask is missing or small':
      'This piece was hard to find in the picture. Colors may be wrong.',
    'no slot mask':
      'This piece was not found in the picture.',
    'no unmasked color pixels':
      'Colors could not be read for this piece.',
    'no style vocabulary for accessory':
      'Accessory style can\'t be read.',
    'accessory components may include props or effects':
      'Accessories may include props or effects. Please check.',
    'style model unavailable': 'Style could not be checked.',
    'evaluation baseline has no style model': 'Style could not be checked.',
  };
  const normalized = warning.trim().toLowerCase().replace(/\s+/g, ' ');
  return Object.entries(mappings).find(([phrase]) => normalized.includes(phrase))?.[1] ?? warning;
}

/** Get unique warnings from components, mapped to plain text */
export function getUniqueWarnings(warnings: string[]): string[] {
  const unique = Array.from(new Set(warnings.map(mapWarningMessage)));
  return unique;
}

/** Group display-only warnings in component order, leaving the old mapper intact. */
export function groupWarnings(components: readonly {
  value: { type: string }; originalAI: { warnings: readonly string[] } | null;
}[]): { text: string; pieces: string[] }[] {
  const afterPiece: Record<string, string> = {
    "Gloves can't be detected from the picture.": "can't be detected from the picture.",
    'Hands may show skin or sleeves. Please check.': 'may show skin or sleeves. Please check.',
    'This piece was hard to find in the picture. Colors may be wrong.': 'was hard to find in the picture. Colors may be wrong.',
    'This piece was not found in the picture.': 'was not found in the picture.',
    'Colors could not be read for this piece.': 'colors could not be read.',
    "Accessory style can't be read.": "style can't be read.",
    'Accessories may include props or effects. Please check.': 'may include props or effects. Please check.',
    'Style could not be checked.': 'style could not be checked.',
  };
  const groups = new Map<string, Set<string>>();
  for (const component of components) {
    for (const warning of component.originalAI?.warnings ?? []) {
      const mapped = mapWarningMessage(warning);
      const text = afterPiece[mapped] ?? mapped;
      if (!groups.has(text)) groups.set(text, new Set());
      groups.get(text)!.add(component.value.type);
    }
  }
  return [...groups].map(([text, pieces]) => ({ text, pieces: [...pieces] }));
}

export function getBandMessage(band: string): string {
  return ({ low: 'Not sure, please check', medium: 'Probably right', high: 'Looks right' } as Record<string, string>)[band] ?? 'Not sure, please check';
}

/** Keep named items, but summarize otherwise indistinguishable "other" rows. */
export function getUnsupportedItemLabels(names: string[]): string[] {
  const otherCount = names.filter(name => name.trim().toLowerCase() === 'other').length;
  return [
    ...names.filter(name => name.trim().toLowerCase() !== 'other').map(name => `${name} — Not shown in 3D yet`),
    ...(otherCount ? [`Other items: not shown in 3D yet (${otherCount})`] : []),
  ];
}
