// The Inventory pages: reading and writing the CSVs in an entity's _Inventory folder. The rules
// and figures are in ../inventory.js.
'use strict';

const path = require('path');
const { toStoredDate, formatDate, STORAGE_FORMAT } = require('../todos');
const { parseCatalog } = require('../catalogs');
const { TABLES, TABLE_NAMES, parseTable, records, nextId, editInventoryCsv, inventoryFigures, topReleases, directorTransactions, recurringEstimates, monthlyReport, reportMonths } = require('../inventory');
const { at, disk, readIfExists } = require('./context');
const { readTentacles, readArchivedTentacleIds, tentacleTree, readDateFormat, writeFileSafely, listCatalogs, readCatalogFile } = require('./store');

const tablePath = (name) => path.join(at().INVENTORY_DIR, TABLES[name].file);

// Every numbered row of the entity's catalogs, for Transactions' Release column. A number in two
// catalogs is the first one's.
async function readReleases() {
  const releases = new Map();
  for (const catalog of await listCatalogs()) {
    const { columns, rows } = parseCatalog(await readCatalogFile(catalog));
    const titleAt = columns.findIndex((h) => /^title$/i.test(h));
    rows.forEach((row) => {
      const id = row[0].trim();
      if (id && !releases.has(id.toLowerCase())) releases.set(id.toLowerCase(), { id, title: titleAt === -1 ? '' : row[titleAt].trim(), file: catalog.file });
    });
  }
  return [...releases.values()];
}

// Every table as its file has it, and the catalogs' `releases`. A missing file has no rows, and
// is made on the first add.
async function readTables() {
  const [releases, ...texts] = await Promise.all([readReleases(), ...TABLE_NAMES.map((name) => readIfExists(tablePath(name)))]);
  const tables = Object.fromEntries(TABLE_NAMES.map((name, i) => [name, Object.assign(parseTable(texts[i], name), { missing: texts[i] === null })]));
  return Object.assign(tables, { releases });
}

// A dropdown can't hold a link, so a [title](address) shows as its title there.
const withoutLinks = (text) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

// What each dropdown offers. Items are labelled with their names, so M1 reads "M1 · Sand Buns".
// Suppliers carry their Type, as some dropdowns only offer one Type. Transactions' `types` are
// the fixed Types, then a Director-<ID> for each director and a RevSplit-<ID> for each share.
function choicesOf(tables, tentacles) {
  const list = (name, idName, nameOf = (r) => r.Name) =>
    records(tables[name], name).filter((r) => r[idName]).map((r) => ({ value: r[idName], label: nameOf(r) ? `${r[idName]} · ${withoutLinks(nameOf(r))}` : r[idName], ...(r.Type ? { type: r.Type } : {}) }));
  const directors = list('directors', 'Director ID');
  const revshares = list('revshares', 'RevSplit ID', (r) => [r['Catalog ID'], r.Recipient].filter(Boolean).join(' · '));
  const typeColumn = TABLES.transactions.columns.find((c) => c.name === 'Type');
  const linked = (prefix, items) => items.map((c) => ({ value: `${prefix}-${c.value}`, label: `${prefix}-${c.label}` }));
  return {
    suppliers: list('suppliers', 'Supplier ID'),
    materials: list('materials', 'Mat ID'),
    products: list('products', 'Cat ID'),
    directors,
    revshares,
    types: typeColumn.choices.map((c) => ({ value: c, label: c })).concat(linked('Director', directors), linked('RevSplit', revshares)),
    releases: tables.releases.map((r) => ({ value: r.id, label: r.title ? `${r.id} · ${withoutLinks(r.title)}` : r.id, file: r.file })),
    tentacles: tentacleTree(tentacles).map((t) => ({ value: t.id, label: `${t.id} · ${t.name}`, level: t.level })),
  };
}

// The columns a table page shows after the file's own (or `before` the named one), worked out
// from the transactions and recipes, one value per row (null when there's nothing to work it out
// from). A `tone` colours a row's value: caution on the larger of a director's deposits and
// withdrawals, pending on money still owed.
const larger = (key, other) => (f) => (f[key] > f[other] ? 'caution' : null);
const owing = (f) => (f.owed ? 'pending' : null);
const COMPUTED = {
  materials: [
    { key: 'lastSpend', label: 'Last order', kind: 'money' },
    { key: 'lastQuantity', label: 'Last order quantity', kind: 'quantity' },
    { key: 'unitCost', label: 'Cost per unit', kind: 'unit' },
    { key: 'stock', label: 'Stock', kind: 'quantity' },
    { key: 'onOrder', label: 'On order', kind: 'quantity' },
  ],
  products: [
    { key: 'unitCost', label: 'Cost per unit', kind: 'unit' },
    { key: 'profit', label: 'Profit per sale', kind: 'profit' },
    // The stock at the sale price, and how many more its recipe could make from what's in stock.
    { key: 'potential', label: 'Potential', kind: 'money' },
    { key: 'stock', label: 'Stock', kind: 'quantity' },
    { key: 'available', label: 'Available to produce', kind: 'quantity' },
    { key: 'onOrder', label: 'On order', kind: 'quantity' },
  ],
  // Each line's Quantity times its material's or product's cost per unit; the page adds a
  // recipe's lines up on its total row.
  recipes: [{ key: 'lineCost', label: 'Cost', kind: 'unit' }],
  directors: [
    { key: 'deposited', label: 'Deposited', kind: 'money', before: 'Notes', tone: larger('deposited', 'withdrawn') },
    { key: 'withdrawn', label: 'Withdrawn', kind: 'money', before: 'Notes', tone: larger('withdrawn', 'deposited') },
    { key: 'owed', label: 'Total owed', kind: 'money', before: 'Notes', tone: owing },
  ],
  revshares: [
    { key: 'earned', label: 'Earned', kind: 'money', before: 'Notes' },
    { key: 'paid', label: 'Paid', kind: 'money', before: 'Notes' },
    { key: 'owed', label: 'Owed', kind: 'money', before: 'Notes', tone: owing },
  ],
};

// One table for its page: the file's headings and rows, the table's own columns (with kinds),
// the worked-out columns and the dropdowns' choices.
async function readInventory(name) {
  if (!Object.hasOwn(TABLES, name)) return null;
  const [tables, tentacles, dateFormat] = await Promise.all([readTables(), readTentacles(), readDateFormat()]);
  const table = tables[name];
  const figures = inventoryFigures(tables, tentacleTree(tentacles));
  const computed = COMPUTED[name] || [];
  // Each row's figures, by its place in the file, as IDs can repeat in a file edited by hand.
  const byRow = figures[name] || [];
  const { title, noun, file, grouped } = TABLES[name];
  return {
    name,
    title,
    noun,
    file,
    grouped: Boolean(grouped),
    missing: table.missing,
    columns: table.columns,
    schema: TABLES[name].columns,
    rows: table.rows,
    computed: computed.map(({ key, label, kind, before }) => Object.assign({ key, label, kind }, before ? { before } : {})),
    figures: byRow.map((f) =>
      Object.assign(
        { values: computed.map((c) => f[c.key]) },
        computed.some((c) => c.tone) ? { tones: computed.map((c) => (c.tone ? c.tone(f) : null)) } : {},
        f.incomplete ? { incomplete: true } : {},
      ),
    ),
    choices: choicesOf(tables, tentacles),
    next: nextId(name, table),
    // Repeating payments due within a week (or overdue), shown faded at the top of Transactions.
    estimates: name === 'transactions' ? recurringEstimates(tables, formatDate(new Date(), STORAGE_FORMAT)) : [],
    // Each director's transactions, by lower-case Director ID, shown when its row is opened.
    ...(name === 'directors'
      ? { ledgers: Object.fromEntries(records(table, name).filter((r) => r['Director ID']).map((r) => [r['Director ID'].toLowerCase(), directorTransactions(tables, r['Director ID'])])) }
      : {}),
    dateFormat,
  };
}

// The Report tab's month (YYYY-MM): this month or one of the REPORT_MONTHS before it, and the
// last whole month when none is asked for or the one asked for isn't offered.
async function inventoryReport(month) {
  const [tables, tentacles, dateFormat] = await Promise.all([readTables(), readTentacles(), readDateFormat()]);
  const tree = tentacleTree(tentacles);
  const offered = reportMonths();
  const chosen = offered.includes(month) ? month : offered[1];
  return Object.assign(monthlyReport(tables, tree, chosen), { dateFormat });
}

async function inventoryOverview() {
  const [tables, tentacles, dateFormat] = await Promise.all([readTables(), readTentacles(), readDateFormat()]);
  const figures = inventoryFigures(tables, tentacleTree(tentacles));
  return Object.assign(figures, {
    // The Directors card lists only those whose account isn't settled.
    directors: figures.directors.filter((d) => d.owed),
    topReleases: topReleases(tables),
    dateFormat,
    files: TABLE_NAMES.map((name) => ({ name, title: TABLES[name].title, count: tables[name].rows.length })),
  });
}

// Adds, changes or deletes a row. A date is typed in DATEFORMAT and stored as YYYY-MM-DD, and a
// new row's Date Added is today unless one is typed (an optional date, such as Expiry Date, stays blank).
async function saveInventoryRow(body) {
  const name = body.table;
  const [tables, tentacles, format] = await Promise.all([readTables(), readTentacles(), readDateFormat()]);
  const text = await readIfExists(tablePath(name));
  const dateColumns = TABLES[name].columns.filter((c) => c.kind === 'date').map((c) => c.name);
  const optional = new Set(TABLES[name].columns.filter((c) => c.optional).map((c) => c.name));
  const stored = (value) => {
    const v = String(value).trim();
    return !v || /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : toStoredDate(v, format);
  };
  const badDate = (heading) => ({ code: 400, body: { error: `${heading} needs a date written as ${format}.` } });
  let edit = body;
  if (body.action === 'add' || body.action === 'line') {
    const values = Object.assign({}, body.values);
    for (const heading of dateColumns) {
      const value = stored(values[heading] || '');
      if (value === null) return badDate(heading);
      values[heading] = value || (optional.has(heading) ? '' : formatDate(new Date(), STORAGE_FORMAT));
    }
    edit = Object.assign({}, body, { values });
  } else if (body.action === 'update' && dateColumns.includes(body.column)) {
    const to = stored(body.to);
    if (to === null) return badDate(body.column);
    edit = Object.assign({}, body, { to });
  }
  // A row from before a tentacle was archived can still be edited; a new one needs a live tentacle.
  const archived = body.action === 'update' ? await readArchivedTentacleIds() : [];
  const tentacleIds = tentacles.map((t) => t.id).concat(archived);
  const result = editInventoryCsv(text, name, edit, tables, tentacleIds);
  if (result.error) return { code: result.code || 400, body: { error: result.error } };
  if (text !== null) {
    await writeFileSafely(tablePath(name), result.text);
    return { code: 200, body: { ok: true } };
  }
  // The first row of a table whose file isn't there yet makes the file.
  await disk.mkdir(at().INVENTORY_DIR, { recursive: true });
  try {
    await disk.writeFile(tablePath(name), result.text, { encoding: 'utf8', flag: 'wx' });
  } catch (err) {
    if (err.code === 'EEXIST') return { code: 409, body: { error: `${TABLES[name].file} was made by something else meanwhile. Try again.` } };
    throw err;
  }
  return { code: 200, body: { ok: true } };
}

module.exports = {
  readTables,
  tablePath,
  readInventory,
  inventoryOverview,
  inventoryReport,
  saveInventoryRow,
};
