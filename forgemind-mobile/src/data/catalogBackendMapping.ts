/**
 * Catalog-to-Backend Character ID Mapping
 * 
 * Maps the 4 catalog character slugs (used in characters.json and device-side projects)
 * to their corresponding backend PostgreSQL UUIDs.
 * 
 * NOT USED YET. This mapping will be used in a future task when implementing backend sync
 * for device-side projects. Device projects use catalog slugs; backend projects require UUIDs.
 * 
 * Generated from backend database query on 2026-11-08.
 */

export interface CatalogBackendMapping {
  catalogId: string;
  backendUuid: string;
  characterName: string;
}

export const CATALOG_BACKEND_CHARACTER_MAP: CatalogBackendMapping[] = [
  {
    catalogId: 'char-jujutsu-kaisen-gojo',
    backendUuid: 'f8631b33-1534-5d29-830d-1b1f979aeeea',
    characterName: 'Gojo Satoru',
  },
  {
    catalogId: 'char-chainsaw-man-makima',
    backendUuid: '5a270360-ed8a-55f1-8e63-65e5d4ec4498',
    characterName: 'Makima',
  },
  {
    catalogId: 'char-zelda-botw-zelda',
    backendUuid: '05a782d3-9824-5bfc-b103-593b0bff8498',
    characterName: 'Princess Zelda',
  },
  {
    catalogId: 'char-original-veira',
    backendUuid: '013795a0-f73e-5f87-bad3-51782829f91e',
    characterName: 'Veyra',
  },
];

/**
 * Get backend UUID for a catalog character ID
 * Returns undefined if not found in the mapping
 */
export function getBackendUuidForCatalogId(catalogId: string): string | undefined {
  return CATALOG_BACKEND_CHARACTER_MAP.find((m) => m.catalogId === catalogId)?.backendUuid;
}

/**
 * Get catalog ID for a backend UUID
 * Returns undefined if not found in the mapping
 */
export function getCatalogIdForBackendUuid(backendUuid: string): string | undefined {
  return CATALOG_BACKEND_CHARACTER_MAP.find((m) => m.backendUuid === backendUuid)?.catalogId;
}
