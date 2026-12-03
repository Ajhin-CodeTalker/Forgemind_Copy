type Schema = Record<string, any>;
/** Closed subset used by existing contracts. Unknown keywords fail before transport. */
export function canonicalSchema(value: unknown): Schema {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('invalid_schema');
  const s = value as Schema;
  if (Object.keys(s).some(k => !['type','properties','required','items','enum','nullable','additionalProperties'].includes(k))) throw Error('invalid_schema');
  const types = Array.isArray(s.type) ? s.type : [String(s.type).toLowerCase()];
  const type = types.find((t: string) => t !== 'null');
  if (!['object','array','string','number','integer','boolean'].includes(type) || types.length > 2 || types.length === 2 && !types.includes('null')) throw Error('invalid_schema');
  const out: Schema = { type: s.nullable || types.includes('null') ? [type,'null'] : type };
  if (s.enum) { if (!Array.isArray(s.enum) || !s.enum.length) throw Error('invalid_schema'); out.enum = [...s.enum]; }
  if (type === 'object') {
    out.properties = Object.fromEntries(Object.entries(s.properties ?? {}).map(([k,v]) => [k,canonicalSchema(v)]));
    out.required = s.required ?? Object.keys(out.properties);
    if (!Array.isArray(out.required) || out.required.some((k: unknown) => typeof k !== 'string' || !Object.hasOwn(out.properties,k))) throw Error('invalid_schema');
    out.additionalProperties = false;
  }
  if (type === 'array') out.items = canonicalSchema(s.items);
  return out;
}
export function geminiSchema(value: unknown): Schema {
  const s = canonicalSchema(value), types = Array.isArray(s.type) ? s.type : [s.type];
  const out: Schema = { ...s, type: types[0].toUpperCase() };
  delete out.additionalProperties;
  if (types.includes('null')) out.nullable = true;
  if (s.properties) out.properties = Object.fromEntries(Object.entries(s.properties).map(([k,v]) => [k,geminiSchema(v)]));
  if (s.items) out.items = geminiSchema(s.items);
  return out;
}
export function validateSchema(value: unknown, schema: unknown): void {
  const s = canonicalSchema(schema), types = Array.isArray(s.type) ? s.type : [s.type];
  if (value === null && types.includes('null')) return;
  const type = types[0];
  if (s.enum && !s.enum.includes(value)) throw Error('invalid_schema_output');
  if (type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('invalid_schema_output');
    const v = value as Record<string,unknown>;
    if (s.required.some((k: string) => !Object.hasOwn(v,k)) || Object.keys(v).some(k => !Object.hasOwn(s.properties,k))) throw Error('invalid_schema_output');
    for (const k of Object.keys(v)) validateSchema(v[k],s.properties[k]);
  } else if (type === 'array') { if (!Array.isArray(value)) throw Error('invalid_schema_output'); value.forEach(v => validateSchema(v,s.items)); }
  else if (type === 'integer' ? !Number.isSafeInteger(value) : typeof value !== type || type === 'number' && !Number.isFinite(value)) throw Error('invalid_schema_output');
}
