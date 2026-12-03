// Match existing mobile garment categories without changing any saved values.
exports.up=pgm=>pgm.sql(`ALTER TABLE owned_attire DROP CONSTRAINT owned_attire_auto_categorized_type_check;
 ALTER TABLE owned_attire ADD CONSTRAINT owned_attire_auto_categorized_type_check CHECK(auto_categorized_type IN ('wig','clothing','top','bottom','footwear','accessory','armor','weapon','prop','fabric','material','other'));`);
exports.down=pgm=>pgm.sql(`ALTER TABLE owned_attire DROP CONSTRAINT owned_attire_auto_categorized_type_check;
 ALTER TABLE owned_attire ADD CONSTRAINT owned_attire_auto_categorized_type_check CHECK(auto_categorized_type IN ('wig','clothing','footwear','accessory','armor','weapon','prop','fabric','material','other'));`);
