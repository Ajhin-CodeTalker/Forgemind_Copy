# Phase B Migration Schemas (Preview - Awaiting Approval)

**Purpose:** Define exact database schemas before writing code  
**Scope:** Config layer, projects API, variant_components, garment_catalog  
**Excluded:** moderation_terms, suggestion_outcomes, model_registry, materials/tools, actuals, price_basis

---

## Migration 027: Config and Audit Layer

### Table: `config`

**Purpose:** Global configuration with version tracking

```sql
CREATE TABLE config (
  key               VARCHAR(100) PRIMARY KEY,
  value             JSONB NOT NULL,
  value_schema      JSONB NOT NULL,  -- JSON Schema for validation
  description       TEXT NOT NULL,
  version           INTEGER NOT NULL DEFAULT 1,
  updated_by        UUID NOT NULL REFERENCES users(user_id),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_config_version ON config(version);
CREATE INDEX idx_config_updated_at ON config(updated_at);
```

**Key Design Decisions:**
- Global `version` column increments on EVERY config write (any key changes → version++)
- `value_schema` stores JSON Schema for server-side validation (ranges, sums, ordering)
- No `scope` column (all config is global; Holder-only writes enforced by routes)

**Initial Config Keys (Phase B):**

```sql
-- Matcher scoring weights
{
  "key": "matcher.weights",
  "value": {"color": 0.7, "keywords": 0.2, "category": 0.1},
  "value_schema": {
    "type": "object",
    "properties": {
      "color": {"type": "number", "minimum": 0, "maximum": 1},
      "keywords": {"type": "number", "minimum": 0, "maximum": 1},
      "category": {"type": "number", "minimum": 0, "maximum": 1}
    },
    "required": ["color", "keywords", "category"],
    "additionalProperties": false,
    "customValidation": "sum_equals_1.0"
  },
  "description": "Matcher scoring weights (must sum to 1.0)"
}

-- Matcher confidence tiers
{
  "key": "matcher.tiers",
  "value": {"excellent": 0.9, "good": 0.75, "fair": 0.6, "poor": 0.4},
  "value_schema": {
    "type": "object",
    "properties": {
      "excellent": {"type": "number", "minimum": 0, "maximum": 1},
      "good": {"type": "number", "minimum": 0, "maximum": 1},
      "fair": {"type": "number", "minimum": 0, "maximum": 1},
      "poor": {"type": "number", "minimum": 0, "maximum": 1}
    },
    "required": ["excellent", "good", "fair", "poor"],
    "additionalProperties": false,
    "customValidation": "descending_order"
  },
  "description": "Matcher confidence tier thresholds (must be in descending order)"
}

-- Matcher thesis tier mapping (5 tiers → 3 thesis tiers)
{
  "key": "matcher.thesis_tiers",
  "value": {
    "exact": ["excellent"],
    "close": ["good", "fair"],
    "loose": ["poor"]
  },
  "value_schema": {
    "type": "object",
    "properties": {
      "exact": {"type": "array", "items": {"type": "string"}},
      "close": {"type": "array", "items": {"type": "string"}},
      "loose": {"type": "array", "items": {"type": "string"}}
    },
    "required": ["exact", "close", "loose"],
    "additionalProperties": false,
    "customValidation": "all_tiers_mapped"
  },
  "description": "Mapping from 5 matcher tiers to 3 thesis tiers (exact/close/loose)"
}

-- Matcher overall quality tiers
{
  "key": "matcher.overall_tiers",
  "value": {"excellent": 0.85, "good": 0.7, "acceptable": 0.5},
  "value_schema": {
    "type": "object",
    "properties": {
      "excellent": {"type": "number", "minimum": 0, "maximum": 1},
      "good": {"type": "number", "minimum": 0, "maximum": 1},
      "acceptable": {"type": "number", "minimum": 0, "maximum": 1}
    },
    "required": ["excellent", "good", "acceptable"],
    "additionalProperties": false,
    "customValidation": "descending_order"
  },
  "description": "Matcher overall quality thresholds"
}

-- Matcher overall weights
{
  "key": "matcher.overall_weights",
  "value": {"quality": 0.7, "completeness": 0.3},
  "value_schema": {
    "type": "object",
    "properties": {
      "quality": {"type": "number", "minimum": 0, "maximum": 1},
      "completeness": {"type": "number", "minimum": 0, "maximum": 1}
    },
    "required": ["quality", "completeness"],
    "additionalProperties": false,
    "customValidation": "sum_equals_1.0"
  },
  "description": "Matcher overall score weights (must sum to 1.0)"
}

-- Readiness formula weights
{
  "key": "readiness.weights",
  "value": {"tasks": 0.4, "items": 0.3, "budget": 0.3},
  "value_schema": {
    "type": "object",
    "properties": {
      "tasks": {"type": "number", "minimum": 0, "maximum": 1},
      "items": {"type": "number", "minimum": 0, "maximum": 1},
      "budget": {"type": "number", "minimum": 0, "maximum": 1}
    },
    "required": ["tasks", "items", "budget"],
    "additionalProperties": false,
    "customValidation": "sum_equals_1.0"
  },
  "description": "Readiness score weights (must sum to 1.0)"
}
```

**Custom Validation Functions (server-side):**
- `sum_equals_1.0` → validate all numeric values sum to 1.0 (tolerance 0.0001)
- `descending_order` → validate values are in descending order
- `all_tiers_mapped` → validate all 5 tiers (excellent/good/fair/poor/no-match) appear exactly once across thesis tier arrays

### Table: `audit_log`

**Purpose:** Track all config changes with old/new values

```sql
CREATE TABLE audit_log (
  audit_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name        VARCHAR(50) NOT NULL,  -- 'config', 'garment_catalog', etc.
  record_key        TEXT NOT NULL,         -- config.key or garment_id, etc.
  action            VARCHAR(10) NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE')),
  old_value         JSONB NULL,            -- Null for INSERT
  new_value         JSONB NULL,            -- Null for DELETE
  changed_by        UUID NOT NULL REFERENCES users(user_id),
  changed_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address        VARCHAR(45) NULL,      -- Optional: track source IP
  user_agent        TEXT NULL              -- Optional: track client
);

CREATE INDEX idx_audit_log_table_name ON audit_log(table_name);
CREATE INDEX idx_audit_log_record_key ON audit_log(record_key);
CREATE INDEX idx_audit_log_changed_by ON audit_log(changed_by);
CREATE INDEX idx_audit_log_changed_at ON audit_log(changed_at DESC);
```

**Trigger Function:** Auto-log config changes

```sql
CREATE OR REPLACE FUNCTION log_config_change()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_log (table_name, record_key, action, old_value, new_value, changed_by)
    VALUES (
      'config',
      NEW.key,
      'UPDATE',
      jsonb_build_object('value', OLD.value, 'version', OLD.version),
      jsonb_build_object('value', NEW.value, 'version', NEW.version),
      NEW.updated_by
    );
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO audit_log (table_name, record_key, action, old_value, new_value, changed_by)
    VALUES (
      'config',
      NEW.key,
      'INSERT',
      NULL,
      jsonb_build_object('value', NEW.value, 'version', NEW.version),
      NEW.updated_by
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER config_audit_trigger
AFTER INSERT OR UPDATE ON config
FOR EACH ROW EXECUTE FUNCTION log_config_change();
```

---

## Migration 028: Garment Catalog

### Table: `garment_catalog`

**Purpose:** Dynamic garment registry with URL-based serving

```sql
CREATE TABLE garment_catalog (
  garment_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot                  VARCHAR(20) NOT NULL
                        CHECK (slot IN ('wig', 'top', 'bottom', 'footwear', 'accessory')),
  garment_name          VARCHAR(200) NOT NULL,
  asset_url             VARCHAR(500) NOT NULL,  -- Server URL to GLB file
  compatible_body_type  VARCHAR(10) NOT NULL
                        CHECK (compatible_body_type IN ('male', 'female', 'unisex')),
  primary_color         VARCHAR(50) NULL,       -- For matching (e.g., 'white', 'black')
  tags                  JSONB NOT NULL DEFAULT '[]',  -- Array of strings for filtering
  tintable_regions      JSONB NULL,             -- Array of region names that can be recolored
  is_placeholder        BOOLEAN NOT NULL DEFAULT false,
  display_order         INTEGER NOT NULL DEFAULT 0,
  created_by            UUID NOT NULL REFERENCES users(user_id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_garment_catalog_slot ON garment_catalog(slot);
CREATE INDEX idx_garment_catalog_body_type ON garment_catalog(compatible_body_type);
CREATE INDEX idx_garment_catalog_tags ON garment_catalog USING GIN(tags);
CREATE INDEX idx_garment_catalog_is_placeholder ON garment_catalog(is_placeholder) WHERE is_placeholder = false;
CREATE INDEX idx_garment_catalog_display_order ON garment_catalog(slot, display_order);
```

**Audit Trigger:**

```sql
CREATE TRIGGER garment_catalog_audit_trigger
AFTER INSERT OR UPDATE OR DELETE ON garment_catalog
FOR EACH ROW EXECUTE FUNCTION log_garment_catalog_change();

CREATE OR REPLACE FUNCTION log_garment_catalog_change()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO audit_log (table_name, record_key, action, old_value, new_value, changed_by)
    VALUES (
      'garment_catalog',
      OLD.garment_id::TEXT,
      'DELETE',
      row_to_json(OLD)::JSONB,
      NULL,
      OLD.created_by  -- Use creator as deleter (updated in application logic)
    );
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO audit_log (table_name, record_key, action, old_value, new_value, changed_by)
    VALUES (
      'garment_catalog',
      NEW.garment_id::TEXT,
      'UPDATE',
      row_to_json(OLD)::JSONB,
      row_to_json(NEW)::JSONB,
      NEW.created_by
    );
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    INSERT INTO audit_log (table_name, record_key, action, old_value, new_value, changed_by)
    VALUES (
      'garment_catalog',
      NEW.garment_id::TEXT,
      'INSERT',
      NULL,
      row_to_json(NEW)::JSONB,
      NEW.created_by
    );
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;
```

**Initial Seed (via import script, not migration):**

```sql
-- Existing garments from garmentRegistry.ts
INSERT INTO garment_catalog (garment_id, slot, garment_name, asset_url, compatible_body_type, primary_color, tags, is_placeholder, display_order, created_by)
VALUES
  (gen_random_uuid(), 'wig', 'White Cap Wig', '/api/garments/Wig_White_Cap_Male.glb', 'male', 'white', '["white", "cap", "short"]', false, 1, (SELECT user_id FROM users WHERE email = 'holder@forgemind.app')),
  (gen_random_uuid(), 'wig', 'White Cap Wig', '/api/garments/Wig_White_Cap_Female.glb', 'female', 'white', '["white", "cap", "short"]', false, 1, (SELECT user_id FROM users WHERE email = 'holder@forgemind.app')),
  (gen_random_uuid(), 'wig', 'Placeholder Wig', NULL, 'unisex', 'red', '["placeholder"]', true, 999, (SELECT user_id FROM users WHERE email = 'holder@forgemind.app'));
```

---

## Migration 029: Populate Variant Components (UPDATED SCHEMA)

### Update: `variant_components` table (already exists from migration 003)

**Existing Schema:**
```sql
CREATE TABLE variant_components (
  variant_component_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id             UUID NOT NULL REFERENCES variants(variant_id) ON DELETE CASCADE,
  component_id           UUID NOT NULL REFERENCES components(component_id) ON DELETE CASCADE,
  is_defining_feature    BOOLEAN NOT NULL DEFAULT false,
  typical_materials      JSONB NULL,
  color_requirements     VARCHAR(100) NULL,
  notes                  TEXT NULL
);
```

**Problem:** Existing schema is relational (variant → component) but needs slot-specific requirements

**Solution:** Add columns to `variant_components`:

```sql
ALTER TABLE variant_components
  ADD COLUMN slot VARCHAR(20) NOT NULL DEFAULT 'accessory'
    CHECK (slot IN ('wig', 'top', 'bottom', 'footwear', 'accessory')),
  ADD COLUMN required BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN keywords JSONB NULL DEFAULT '[]',
  ADD COLUMN component_type VARCHAR(30) NULL,  -- 'jacket', 'wig', 'pants', etc.
  ADD COLUMN primary_color VARCHAR(50) NULL,   -- '#FFFFFF', 'white', etc.
  ADD COLUMN style_tags JSONB NULL DEFAULT '[]';

-- Drop DEFAULT after adding (backfill)
ALTER TABLE variant_components ALTER COLUMN slot DROP DEFAULT;

-- Add unique constraint: one component per slot per variant
CREATE UNIQUE INDEX idx_variant_components_variant_slot ON variant_components(variant_id, slot);
```

**New Structure:**
- Each row = one component requirement for one slot of one variant
- `component_id` now NULLABLE (not all requirements map to existing components)
- Slot requirements inline (no need to join to `components` table for matcher)

**CSV Template for Team (see separate file):**
```csv
variant_id,slot,required,component_type,primary_color,keywords,is_defining_feature,notes
var-gojo-s2-uniform,wig,true,wig,white,"[""white"",""spiky"",""short"",""anime""]",true,Must be white and spiky
var-gojo-s2-uniform,top,true,jacket,black,"[""black"",""high-collar"",""formal"",""buttoned""]",true,High-collar black jacket
...
```

**Import Script Approach:**
1. Read existing Flask JSON files (`forgemind-ai/datasets/cosplay_matches/*.json`)
2. Parse `required_items` structure
3. For each category → create `variant_components` row
4. Team reviews and fills CSV for unmapped variants

---

## Migration 030: Projects API Support

**No new tables needed** - schema exists from migration 006.

**Changes:**
1. Add `global_config_version` column to track config freshness:

```sql
ALTER TABLE projects
  ADD COLUMN config_version_at_creation INTEGER NULL;

-- Backfill with current version
UPDATE projects
SET config_version_at_creation = (SELECT version FROM config LIMIT 1);
```

---

## Rollback Plan

### Migration 027 Rollback:
```sql
DROP TRIGGER IF EXISTS config_audit_trigger ON config;
DROP FUNCTION IF EXISTS log_config_change();
DROP TABLE IF EXISTS audit_log;
DROP TABLE IF EXISTS config;
```

### Migration 028 Rollback:
```sql
DROP TRIGGER IF EXISTS garment_catalog_audit_trigger ON garment_catalog;
DROP FUNCTION IF EXISTS log_garment_catalog_change();
DROP TABLE IF EXISTS garment_catalog;
```

### Migration 029 Rollback:
```sql
DROP INDEX IF EXISTS idx_variant_components_variant_slot;
ALTER TABLE variant_components
  DROP COLUMN IF EXISTS style_tags,
  DROP COLUMN IF EXISTS primary_color,
  DROP COLUMN IF EXISTS component_type,
  DROP COLUMN IF EXISTS keywords,
  DROP COLUMN IF EXISTS required,
  DROP COLUMN IF EXISTS slot;
```

### Migration 030 Rollback:
```sql
ALTER TABLE projects DROP COLUMN IF EXISTS config_version_at_creation;
```

---

## Config Offline Behavior

**First Launch (No Cached Config):**
- Mobile starts with hard-coded fallback values (embedded in app)
- Shows "Loading configuration..." message
- On successful GET /api/config, caches locally and switches to live config
- If GET fails, continues with fallback values + "Offline mode" indicator

**Subsequent Launches:**
- Mobile checks cached `config_version`
- Calls `GET /api/config/version` (lightweight endpoint, returns single integer)
- If version changed → fetch full config via `GET /api/config`
- If server unreachable → use cached config + show staleness timestamp

**Staleness Indicator:**
- "Config last updated: 2 days ago (server unreachable)"
- Yellow warning if cache >7 days old
- Red warning if cache >30 days old

---

## Security Measures

### CSRF Protection
- All config write routes require CSRF token (Express `csurf` middleware)
- Token generated on login, included in form submissions
- SameSite=Strict cookie policy

### Role Checks
- Config write routes: `requireRole('holder')` middleware
- Projects routes: `requireSession` (user can only CRUD their own)
- Garment catalog write: `requireRole('holder')`
- Audit log read: `requireRole('holder')` OR own records only

### Validation
- Every config write validates against `value_schema` via `ajv` library
- Custom validators run after JSON Schema passes
- Invalid writes return 400 with detailed error message

---

## Open Questions

1. **⚠️ SKILL LEVELS:** Fixed rule (keep CHECK constraint) OR data (add `skill_levels` table)? This determines if we need another table in Phase B.

2. **Config version increment strategy:** Should we increment version ONLY when matcher/readiness weights change (narrow), or on ANY config change (broad)? Broad is safer for mobile refresh logic.

3. **Garment file storage:** Should backend store GLB files in `uploads/garments/` OR use S3/external storage? Affects `asset_url` format.

4. **Component_id nullable:** Should we allow `variant_components.component_id = NULL` for inline requirements, or require every requirement to create a `components` row first?

---

## Estimated Phase B Effort

- Migration 027 (config + audit): 3 hours (schema + triggers + validation)
- Migration 028 (garment catalog): 2 hours (schema + trigger + import script)
- Migration 029 (variant components): 4 hours (ALTER + CSV template + Flask JSON parser)
- Migration 030 (projects version): 1 hour (ALTER + backfill)
- Backend routes (config CRUD): 4 hours (GET/PUT + validation + CSRF)
- Backend routes (projects CRUD): 6 hours (full REST + mobile service)
- Backend routes (garment catalog CRUD): 3 hours (GET/POST/DELETE + file upload)
- Mobile config service: 3 hours (fetch/cache/version check)
- Mobile projects service: 4 hours (CRUD + context integration)
- Import scripts: 4 hours (Flask JSON parser + CSV loader + seed data)
- Testing: 4 hours (unit + integration)

**Total:** ~38 hours (~5 days)

---

**AWAITING APPROVAL:**
1. Schema designs look correct?
2. Skill levels decision (CHECK constraint OR table)?
3. Config version strategy (narrow OR broad)?
4. Garment storage location (local OR S3)?
5. Component_id nullable (yes OR no)?

Once approved, I will create the actual migration files and begin Phase B implementation.

