// Candidate only. Task 04A validates SQL inside rollback-only clone transactions.
const fs = require('node:fs');
const path = require('node:path');
exports.shorthands = undefined;
exports.up = pgm => pgm.sql(fs.readFileSync(path.join(__dirname, 'sql/031_connected_projects.up.sql'), 'utf8'));
exports.down = pgm => pgm.sql(fs.readFileSync(path.join(__dirname, 'sql/031_connected_projects.down.sql'), 'utf8'));
