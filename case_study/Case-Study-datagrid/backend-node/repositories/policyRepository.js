// Data-access layer: the ONLY file that knows the data comes from a CSV.
// Swapping to a database later means rewriting this file, nothing above it.
const fs = require('fs/promises');
const { parse } = require('csv-parse/sync');
const config = require('../config');
const { fromCsvRow } = require('../models/policy');

let cache = null; // the file is small (~1200 rows) and read-only for now

const loadAll = async () => {
  if (cache) return cache;

  const content = await fs.readFile(config.dataFile, 'utf8');
  const rows = parse(content, {
    columns: (header) => header.map((h) => h.trim()), // some headers have leading spaces
    skip_empty_lines: true,
    trim: true,
  });

  cache = rows.map(fromCsvRow);
  return cache;
};

const findAll = async () => loadAll();

module.exports = { findAll };
