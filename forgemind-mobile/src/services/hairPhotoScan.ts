import type { HairDescriptor } from '../utils/hairMaskDescriptor';
export interface HairMask { encoding: 'base64-bitset-msb'; width: number; height: number; data: string; bbox: number[]; coverage: number; height_ratio_body: number | null; height_ratio_head: number | null }
export async function describeReferenceHair(_uri: string, _mask: HairMask | null | undefined): Promise<HairDescriptor | null> { return null; }
export async function scanInventoryHair(_uri: string): Promise<HairDescriptor | null> { return null; }
