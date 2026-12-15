// Inventory: the CSVs in an entity's _Inventory folder (suppliers, materials, products, recipes,
// transactions, director accounts and revenue shares), the rules for editing them, and the
// figures worked out from them.
// Pure text functions only; lib/inventory.js does the file work.
'use strict';

const { parseCsv, addPeriod } = require('./todos');
const { catalogText } = require('./catalogs');

// Each file's columns, in the order a new file is written. A column's kind decides how it's
// checked and which control edits it:
//   date: YYYY-MM-DD.  id: the row's ID.  text, links (URLs split by commas).
//   ref: an ID from another table; `only` limits its dropdown to suppliers of that Type, though
//   any supplier is accepted, so a choice made before still saves.
//   item: an ID from the table its `by` column names.
//   tentacle: a Tentacles.csv ID.  choice: one of `choices`.
//   release: a catalog number from any of the entity's catalogs (`tables.releases`).
// A `shared` column is the same on every line of a group, so the page shows it once.
//   money: GBP, + in and - out.  price: GBP, £0 or more.  quantity: + in and - out.
//   amount: a positive quantity.  percent: a share from 0% to 100%, written like 50%.
const TABLES = {
  suppliers: {
    title: 'Suppliers',
    noun: 'supplier',
    file: 'Suppliers.csv',
    prefix: 'S',
    width: 3,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Supplier ID', kind: 'id' },
      // What a supplier supplies, which decides the dropdowns it's offered in.
      { name: 'Type', kind: 'choice', choices: ['Service', 'Material', 'Product'] },
      { name: 'Name', kind: 'text', required: true },
      { name: 'Links', kind: 'links' },
      { name: 'Notes', kind: 'text' },
    ],
  },
  materials: {
    title: 'Materials',
    noun: 'material',
    file: 'Materials.csv',
    prefix: 'M',
    width: 1,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Mat ID', kind: 'id' },
      { name: 'Name', kind: 'text', required: true },
      { name: 'Supplier', kind: 'ref', table: 'suppliers', only: 'Material' },
      { name: 'Notes', kind: 'text' },
    ],
  },
  products: {
    title: 'Products',
    noun: 'product',
    file: 'Products.csv',
    prefix: 'P',
    width: 3,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Cat ID', kind: 'id' },
      { name: 'Supplier ID', kind: 'ref', table: 'suppliers', only: 'Product' },
      { name: 'Tentacle', kind: 'tentacle', required: true },
      { name: 'Name', kind: 'text', required: true },
      { name: 'Sale Price', kind: 'price' },
      { name: 'Notes', kind: 'text' },
    ],
  },
  // A recipe is every line with its Recipe ID: one line per material or product it uses.
  recipes: {
    title: 'Recipes',
    noun: 'recipe line',
    file: 'Recipes.csv',
    prefix: 'RP',
    width: 1,
    grouped: true,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Recipe ID', kind: 'id' },
      { name: 'Cat ID', kind: 'ref', table: 'products', required: true, shared: true },
      { name: 'Mat Type', kind: 'choice', choices: ['Material', 'Product'], required: true },
      { name: 'Mat ID', kind: 'item', by: 'Mat Type', required: true },
      { name: 'Quantity', kind: 'amount', required: true },
    ],
  },
  // A transaction is every line with its Transaction ID, such as a sale and its postage. A
  // Monthly or Annual line is a payment that repeats: see recurringSeries. A Digital line is
  // money from downloads or streams, with no stock: see topReleases.
  transactions: {
    title: 'Transactions',
    noun: 'transaction line',
    file: 'Transactions.csv',
    prefix: 'TRA',
    width: 4,
    grouped: true,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Transaction ID', kind: 'id' },
      { name: 'Supplier ID', kind: 'ref', table: 'suppliers' },
      { name: 'Tentacle', kind: 'tentacle', required: true },
      { name: 'Release', kind: 'release' },
      { name: 'Amount', kind: 'money', required: true },
      // Also Director-<ID> or RevSplit-<ID> (`linked`): money a director put in or took out, or
      // a payment of a revenue share.
      { name: 'Type', kind: 'choice', choices: ['Material', 'Product', 'Digital', 'Monthly', 'Annual'], linked: true },
      { name: 'Item', kind: 'item', by: 'Type' },
      { name: 'Quantity', kind: 'quantity' },
      { name: 'Status', kind: 'choice', choices: ['Pending', 'Approved'], required: true, fallback: 'Approved' },
      { name: 'Notes', kind: 'text' },
    ],
  },
  // A director's account: what they've put into the business and taken out, from the
  // transaction lines whose Type is Director-<their ID>. See directorAccounts.
  directors: {
    title: 'Director accounts',
    noun: 'director',
    file: 'Directors.csv',
    prefix: 'D',
    width: 3,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Director ID', kind: 'id' },
      { name: 'Name', kind: 'text', required: true },
      { name: 'Notes', kind: 'text' },
    ],
  },
  // A share of one release's sales owed to someone, such as its artist, from its Date Added
  // until its Expiry Date. It's paid by lines whose Type is RevSplit-<its ID>. See revenueShares.
  revshares: {
    title: 'Revenue shares',
    noun: 'revenue share',
    file: 'RevenueShares.csv',
    prefix: 'RS',
    width: 3,
    columns: [
      { name: 'Date Added', kind: 'date' },
      { name: 'Expiry Date', kind: 'date', optional: true },
      { name: 'Catalog ID', kind: 'release', required: true },
      { name: 'RevSplit ID', kind: 'id' },
      { name: 'Physical Share', kind: 'percent' },
      { name: 'Digital Share', kind: 'percent' },
      { name: 'Recipient', kind: 'text', required: true },
      { name: 'Notes', kind: 'text' },
    ],
  },
};
const TABLE_NAMES = Object.keys(TABLES);
// A Type or Mat Type names the table its item comes from.
const ITEM_TABLES = { material: 'materials', product: 'products' };
// A transaction Type that repeats, and how many months apart.
const RECURRING = { monthly: 1, annual: 12 };
const recurringMonths = (type) => RECURRING[String(type || '').trim().toLowerCase()] || 0;
// A transaction Type naming a director or a revenue share, and the table it's from.
const LINKED_TYPES = { director: 'directors', revsplit: 'revshares' };
const LINKED_LABELS = { directors: 'Director', revshares: 'RevSplit' };
// "Director-D001" → { table: 'directors', id: 'D001' }, or null for any other Type.
function linkedType(value) {
  const m = String(value || '').trim().match(/^(director|revsplit)-(.+)$/i);
  return m ? { table: LINKED_TYPES[m[1].toLowerCase()], id: m[2].trim() } : null;
}
const linkedName = (table, id) => LINKED_LABELS[table] + '-' + id;

const idColumn = (name) => TABLES[name].columns.find((c) => c.kind === 'id').name;
const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
// A table's rows as objects, or none when `tables` doesn't have it.
const rowsOf = (tables, name) => (tables[name] ? records(tables[name], name) : []);

// ---------- reading ----------

// A file's headings and rows, each row padded or trimmed to the headings. A missing or empty
// file has the table's own headings.
function parseTable(text, name) {
  const all = text === null ? [] : parseCsv(text).filter((row) => row.some((v) => v.trim() !== ''));
  const columns = all.length ? all[0].map((h) => h.trim()) : TABLES[name].columns.map((c) => c.name);
  const rows = all.slice(1).map((row) => columns.map((_, i) => (row[i] || '').trim()));
  return { columns, rows };
}

// Rows as objects keyed by the table's column names. Headings are matched ignoring case. A
// column the file doesn't have is blank, or left out when `strict`, so it isn't checked.
function records({ columns, rows }, name, strict = false) {
  const at = TABLES[name].columns.map((c) => [c.name, columns.findIndex((h) => same(h, c.name))]).filter(([, i]) => !strict || i !== -1);
  return rows.map((row, index) => Object.assign({ index }, ...at.map(([key, i]) => ({ [key]: i === -1 ? '' : row[i] }))));
}

// A typed number: "£1,234.50", "-3" or "−3". Null if it isn't one.
function readNumber(value) {
  const text = String(value).trim().replace(/^([-−]?)\s*£/, '$1').replace(/,/g, '').replace(/^−/, '-');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : null;
}

// A typed share, "50%" or "50", as a number from 0 to 100. Null if it isn't one.
function readPercent(value) {
  const n = readNumber(String(value).trim().replace(/%$/, ''));
  return n === null || n < 0 || n > 100 ? null : n;
}

const typeTable = (value) => ITEM_TABLES[String(value).trim().toLowerCase()] || null;

// ---------- IDs ----------

// The next free ID: one more than the highest number used with the prefix the table's rows
// use, in as many digits, so S002 is followed by S003 and TRA0003 by TRA0004.
function nextId(name, table) {
  const ids = records(table, name).map((r) => r[idColumn(name)]).filter(Boolean);
  const last = ids.map((id) => id.match(/^(.*?)(\d+)$/)).filter(Boolean).pop();
  const prefix = last ? last[1] : TABLES[name].prefix;
  const width = last ? last[2].length : TABLES[name].width;
  const used = ids.map((id) => id.match(/^(.*?)(\d+)$/)).filter((m) => m && same(m[1], prefix)).map((m) => Number(m[2]));
  const taken = new Set(ids.map((id) => id.toLowerCase()));
  let n = (used.length ? Math.max(...used) : 0) + 1;
  while (taken.has((prefix + String(n).padStart(width, '0')).toLowerCase())) n++;
  return prefix + String(n).padStart(width, '0');
}

// Where an ID is used in the other tables, as "2 recipe lines and 1 transaction line".
function usesOf(name, id, tables) {
  if (!id) return [];
  const count = (table, test) => records(tables[table], table).filter(test).length;
  const found = [];
  const add = (n, noun) => n && found.push(`${n} ${noun}${n === 1 ? '' : 's'}`);
  if (name === 'suppliers') {
    add(count('materials', (r) => same(r.Supplier, id)), 'material');
    add(count('products', (r) => same(r['Supplier ID'], id)), 'product');
    add(count('transactions', (r) => same(r['Supplier ID'], id)), 'transaction line');
  }
  if (name === 'materials' || name === 'products') {
    const type = name === 'materials' ? 'material' : 'product';
    if (name === 'products') add(count('recipes', (r) => same(r['Cat ID'], id)), 'recipe line for it');
    add(count('recipes', (r) => same(r['Mat Type'], type) && same(r['Mat ID'], id)), 'recipe line using it');
    add(count('transactions', (r) => same(r.Type, type) && same(r.Item, id)), 'transaction line');
  }
  if (name === 'directors' || name === 'revshares') {
    add(count('transactions', (r) => {
      const linked = linkedType(r.Type);
      return linked && linked.table === name && same(linked.id, id);
    }), 'transaction line');
  }
  return found;
}

const listText = (items) => (items.length > 1 ? items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1] : items[0]);

// ---------- checking a row ----------

// The IDs each dropdown offers: suppliers, materials, products, releases and tentacles.
function idSets(tables, tentacleIds) {
  const ids = (name) => rowsOf(tables, name).map((r) => r[idColumn(name)]).filter(Boolean);
  return { suppliers: ids('suppliers'), materials: ids('materials'), products: ids('products'), directors: ids('directors'), revshares: ids('revshares'), releases: (tables.releases || []).map((r) => r.id), tentacles: tentacleIds };
}

// A product's recipe uses another product: true if that one's recipe leads back to `catId`.
function makesLoop(recipes, catId, usedId) {
  const seen = new Set();
  const uses = (id) => {
    if (same(id, catId)) return true;
    if (seen.has(id.toLowerCase())) return false;
    seen.add(id.toLowerCase());
    return recipes.filter((r) => same(r['Cat ID'], id) && same(r['Mat Type'], 'product')).some((r) => uses(r['Mat ID']));
  };
  return uses(usedId);
}

// Tidies `row` (an object keyed by column name) in place and returns an error message, or null.
// `others` are the table's other rows, also as objects.
function rowError(name, row, others, tables, tentacleIds) {
  const ids = idSets(tables, tentacleIds);
  const known = (list, value) => list.find((id) => same(id, value));
  for (const column of TABLES[name].columns) {
    if (!(column.name in row)) continue; // a column the file doesn't have
    let value = String(row[column.name]).trim();
    if (!value && column.fallback) value = column.fallback;
    if (!value) {
      if (column.required) return `${column.name} can't be empty.`;
      row[column.name] = '';
      continue;
    }
    if (column.kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${column.name} needs a date.`;
    const linked = column.linked && linkedType(value);
    if (linked) {
      const id = known(ids[linked.table], linked.id);
      if (!id) return `${linked.id} isn't in ${TABLES[linked.table].title}.`;
      value = linkedName(linked.table, id);
    } else if (column.kind === 'choice') {
      const choice = column.choices.find((c) => same(c, value));
      if (!choice) return `${column.name} must be ${listText(column.choices.map((c) => c)).replace(/ and /, ' or ')}.`;
      value = choice;
    }
    if (column.kind === 'tentacle') {
      if (!known(ids.tentacles, value)) return `${value} isn't a tentacle.`;
      value = known(ids.tentacles, value);
    }
    if (column.kind === 'ref') {
      if (!known(ids[column.table], value)) return `${value} isn't in ${TABLES[column.table].title}.`;
      value = known(ids[column.table], value);
    }
    if (column.kind === 'release') {
      if (!known(ids.releases, value)) return `${value} isn't in a catalog.`;
      value = known(ids.releases, value);
    }
    if (column.kind === 'percent') {
      const n = readPercent(value);
      if (n === null) return `${column.name} needs a share from 0% to 100%, such as 50%.`;
      value = n + '%';
    }
    if (['money', 'price', 'quantity', 'amount'].includes(column.kind)) {
      const n = readNumber(value);
      if (n === null) return `${column.name} needs a number.`;
      if (column.kind === 'price' && n < 0) return `${column.name} can't be less than £0.`;
      if (['quantity', 'amount'].includes(column.kind) && n === 0) return `${column.name} can't be 0.`;
      if (column.kind === 'amount' && n < 0) return `${column.name} needs to be more than 0.`;
      value = ['money', 'price'].includes(column.kind) ? n.toFixed(2) : String(n);
    }
    row[column.name] = value;
  }
  // An item needs a type to say where it's from, and a quantity of it.
  const item = TABLES[name].columns.find((c) => c.kind === 'item');
  // A repeating payment has no item or quantity, and its Notes name it, as that's how its
  // next payment is matched to it.
  if (name === 'transactions' && recurringMonths(row.Type)) {
    if (row.Item || row.Quantity) return `A ${row.Type} line has no Item or Quantity.`;
    if ('Notes' in row && !row.Notes) return `Name a ${row.Type} line in its Notes, such as Studio rent.`;
  } else if (name === 'transactions' && linkedType(row.Type)) {
    if (row.Item || row.Quantity) return `A ${row.Type} line has no Item or Quantity.`;
  } else if (name === 'transactions' && same(row.Type || '', 'digital')) {
    if (row.Item || row.Quantity) return 'A Digital line has no Item or Quantity. Choose its Release instead.';
  } else if (item && item.name in row) {
    const from = typeTable(row[item.by]);
    if (row[item.by] && !row[item.name]) return `Choose the ${row[item.by].toLowerCase()} for ${item.name}.`;
    if (!row[item.by] && row[item.name]) return `Choose a ${item.by} for ${row[item.name]}.`;
    if (from) {
      const id = known(ids[from], row[item.name]);
      if (!id) return `${row[item.name]} isn't in ${TABLES[from].title}.`;
      row[item.name] = id;
    }
    if (name === 'transactions' && 'Quantity' in row && Boolean(row.Type) !== Boolean(row.Quantity))
      return row.Type ? 'A line with a Type needs a Quantity.' : 'A Quantity needs a Type and an Item.';
  }
  const idName = idColumn(name);
  const id = row[idName];
  if (!id) return `${idName} can't be empty.`;
  if (!TABLES[name].grouped && others.some((r) => same(r[idName], id))) return `${id} is already in ${TABLES[name].title}.`;
  if (name === 'revshares' && row['Expiry Date'] && row['Date Added'] && row['Expiry Date'] < row['Date Added']) return 'The Expiry Date is before the Date Added.';
  if (name === 'recipes') {
    const lines = others.filter((r) => same(r['Recipe ID'], id));
    if (lines.some((r) => !same(r['Cat ID'], row['Cat ID']))) return `${id} is the recipe for ${lines[0]['Cat ID']}.`;
    const recipe = others.find((r) => same(r['Cat ID'], row['Cat ID']) && !same(r['Recipe ID'], id));
    if (recipe) return `${row['Cat ID']} already has the recipe ${recipe['Recipe ID']}. Add a line to that one instead.`;
    if (lines.some((r) => same(r['Mat Type'], row['Mat Type']) && same(r['Mat ID'], row['Mat ID']))) return `${row['Mat ID']} is already in ${id}.`;
    if (same(row['Mat Type'], 'product') && makesLoop([...others, row], row['Cat ID'], row['Mat ID'])) return `${row['Cat ID']} can't be made from ${row['Mat ID']}, as ${row['Mat ID']} is made from ${row['Cat ID']}.`;
  }
  return null;
}

// ---------- editing ----------

// Adds, changes or deletes a row. Returns { text } or { error, code }. Rows are found by
// `index`, checked against the `id` they had when the page was drawn.
//   add:    `values` by column name. A blank ID gets the next one. An ID in use is refused.
//   line:   another line of the grouped row at `index`, with its ID.
//   update: `column` set to `to`, and any `more` columns (a Type with its Item) at once.
//   delete: the row goes, unless another table uses its ID.
//   delete-group: every line with the ID of the grouped row at `index` goes (a whole transaction).
// `tables` holds every table as read, including this one, and `tentacleIds` the tentacles.
function editInventoryCsv(text, name, body, tables, tentacleIds) {
  const table = parseTable(text, name);
  const { columns, rows } = table;
  const idName = idColumn(name);
  const idAt = columns.findIndex((h) => same(h, idName));
  if (idAt === -1) return { error: `${TABLES[name].file} has no ${idName} column. Fix it on the Compatibility page.` };
  const all = records(table, name, true);
  // Only the columns the file has, keyed by its own headings.
  const asRow = (record) => columns.map((h) => {
    const column = TABLES[name].columns.find((c) => same(c.name, h));
    return String(record[column ? column.name : h] || '');
  });
  const fromValues = (values) => Object.assign({}, ...columns.map((h) => {
    const column = TABLES[name].columns.find((c) => same(c.name, h));
    return { [column ? column.name : h]: String(values[column ? column.name : h] || '').trim() };
  }));
  const changed = { error: 'That row has changed in the file, so nothing was updated.', code: 409 };
  const done = (list) => ({ text: catalogText(text === null ? '\r\n' : text, columns, list) });

  if (body.action === 'add') {
    const row = fromValues(body.values);
    const given = row[idName];
    if (!given) row[idName] = nextId(name, table);
    else if (all.some((r) => same(r[idName], given))) return { error: `${given} is already in use.${TABLES[name].grouped ? ' Use Add a line on it instead.' : ''}` };
    const error = rowError(name, row, all, tables, tentacleIds);
    return error ? { error } : done([...rows, asRow(row)]);
  }
  const target = all[body.index];
  if (!target || target[idName] !== body.id) return changed;
  if (body.action === 'line') {
    if (!TABLES[name].grouped) return { error: 'Invalid request' };
    const row = fromValues(Object.assign({}, body.values, { [idName]: target[idName] }));
    const error = rowError(name, row, all, tables, tentacleIds);
    if (error) return { error };
    // Straight after the group's last line, so a transaction's lines stay together.
    const last = Math.max(...all.filter((r) => r[idName] === target[idName]).map((r) => r.index));
    return done([...rows.slice(0, last + 1), asRow(row), ...rows.slice(last + 1)]);
  }
  if (body.action === 'delete-group') {
    if (!TABLES[name].grouped) return { error: 'Invalid request' };
    return done(rows.filter((_, i) => all[i][idName] !== target[idName]));
  }
  if (body.action === 'delete') {
    const uses = TABLES[name].grouped ? [] : usesOf(name, target[idName], tables);
    if (uses.length) return { error: `${target[idName]} is used by ${listText(uses)}, so it can't be deleted.` };
    return done(rows.filter((_, i) => i !== body.index));
  }
  const column = TABLES[name].columns.find((c) => same(c.name, body.column));
  const key = column ? column.name : columns.find((h) => h === body.column);
  if (!key || !columns.some((h) => same(h, key))) return { error: 'Invalid request' };
  const more = Object.entries(body.more || {}).map(([h, v]) => [(TABLES[name].columns.find((c) => same(c.name, h)) || {}).name, v]);
  if (more.some(([h]) => !h || !(h in target))) return { error: 'Invalid request' };
  const row = Object.assign({}, target, Object.fromEntries(more.map(([h, v]) => [h, String(v)])), { [key]: String(body.to) });
  const others = all.filter((r) => r.index !== body.index);
  if (key === idName) {
    if (!row[idName].trim()) return { error: `${idName} can't be empty.` };
    const uses = TABLES[name].grouped ? [] : usesOf(name, target[idName], tables);
    if (uses.length && !same(row[idName], target[idName])) return { error: `${target[idName]} is used by ${listText(uses)}, so its ID can't change.` };
    if (TABLES[name].grouped && others.some((r) => same(r[idName], row[idName].trim()))) return { error: `${row[idName].trim()} is already in use.` };
  }
  // A recipe is for one product, so changing one line's product changes them all.
  const group = name === 'recipes' && key === 'Cat ID' ? others.filter((r) => r[idName] === target[idName]) : [];
  const checked = others.filter((r) => !group.includes(r));
  // Catalog rows can be deleted or renumbered while a line names them, so a release the line
  // already had is kept, and the rest of the line can still be edited.
  const kept = target.Release ? Object.assign({}, tables, { releases: (tables.releases || []).concat({ id: target.Release }) }) : tables;
  const error = rowError(name, row, checked, kept, tentacleIds);
  if (error) return { error };
  const out = rows.slice();
  out[body.index] = asRow(row);
  group.forEach((r) => (out[r.index] = asRow(Object.assign({}, r, { 'Cat ID': row['Cat ID'] }))));
  return done(out);
}

// ---------- figures ----------

const sum = (list) => list.reduce((total, n) => total + n, 0);
const approved = (r) => same(r.Status, 'approved');
const pending = (r) => same(r.Status, 'pending');

// Every figure the pages show. Amounts: + is money in, - money out. Quantities: + stock in,
// - stock out. Only Approved lines count towards totals; Pending ones are shown beside them.
// `tree` is tentacleTree's list, to add sub-tentacles' money to their parents', and `today` starts
// the projection.
function inventoryFigures(tables, tree, today = new Date()) {
  const lines = records(tables.transactions, 'transactions').map((r) => Object.assign(r, { amount: readNumber(r.Amount), quantity: readNumber(r.Quantity) }));
  const recipes = records(tables.recipes, 'recipes');
  const linesFor = (type, id) => lines.filter((r) => same(r.Type, type) && same(r.Item, id) && r.quantity !== null);
  const stockOf = (list) => ({ stock: sum(list.filter(approved).map((r) => r.quantity)), onOrder: sum(list.filter((r) => pending(r) && r.quantity > 0).map((r) => r.quantity)) });

  // A material costs what its latest order cost per unit, whether that order has arrived or not.
  const materials = records(tables.materials, 'materials').map((m) => {
    const list = linesFor('material', m['Mat ID']);
    const orders = list.filter((r) => r.quantity > 0 && r.amount !== null);
    const last = orders.reduce((latest, r) => (!latest || r['Date Added'] >= latest['Date Added'] ? r : latest), null);
    return Object.assign(
      { id: m['Mat ID'], name: m.Name, lastSpend: last ? Math.abs(last.amount) : null, lastQuantity: last ? last.quantity : null, unitCost: last ? Math.abs(last.amount) / last.quantity : null },
      stockOf(list)
    );
  });

  // A product costs what its recipe's materials and products cost now. A missing cost makes
  // it incomplete rather than free.
  const costs = new Map();
  function costOf(catId, seen = new Set()) {
    const key = catId.toLowerCase();
    if (costs.has(key)) return costs.get(key);
    const parts = recipes.filter((r) => same(r['Cat ID'], catId));
    if (!parts.length || seen.has(key)) return { cost: null, incomplete: false };
    seen.add(key);
    let cost = 0;
    let incomplete = false;
    for (const part of parts) {
      const line = partCost(part, seen);
      if (line.cost === null || line.incomplete) incomplete = true;
      cost += line.cost || 0;
    }
    const result = { cost, incomplete };
    costs.set(key, result);
    return result;
  }
  // One recipe line's cost: its Quantity times that material's or product's cost per unit.
  function partCost(part, seen = new Set()) {
    const quantity = readNumber(part.Quantity) || 0;
    if (same(part['Mat Type'], 'product')) {
      const { cost, incomplete } = costOf(part['Mat ID'], seen);
      return { cost: cost === null ? null : quantity * cost, incomplete };
    }
    const unit = (materials.find((m) => same(m.id, part['Mat ID'])) || {}).unitCost ?? null;
    return { cost: unit === null ? null : quantity * unit, incomplete: false };
  }
  const recipeLines = recipes.map((part) => {
    const { cost, incomplete } = partCost(part);
    return { id: part['Recipe ID'], lineCost: cost, incomplete };
  });

  // How many of a product its recipe could make from what's in stock now: the fewest whole
  // batches any one of its materials or products allows. Null without a recipe.
  const productStock = new Map(records(tables.products, 'products').map((p) => [p['Cat ID'].toLowerCase(), stockOf(linesFor('product', p['Cat ID'])).stock]));
  function availableToProduce(catId) {
    const parts = recipes.filter((r) => same(r['Cat ID'], catId));
    if (!parts.length) return null;
    return Math.min(
      ...parts.map((part) => {
        const needed = readNumber(part.Quantity) || 0;
        if (needed <= 0) return Infinity;
        const held = same(part['Mat Type'], 'product')
          ? productStock.get(String(part['Mat ID']).toLowerCase()) || 0
          : (materials.find((m) => same(m.id, part['Mat ID'])) || { stock: 0 }).stock;
        return Math.floor(Math.max(0, held) / needed);
      })
    );
  }

  const products = records(tables.products, 'products').map((p) => {
    const list = linesFor('product', p['Cat ID']);
    const done = list.filter(approved);
    const { cost, incomplete } = costOf(p['Cat ID']);
    const { stock, onOrder } = stockOf(list);
    const available = availableToProduce(p['Cat ID']);
    const produced = sum(done.filter((r) => r.quantity > 0).map((r) => r.quantity));
    // What each sale makes over what the product costs. Needs both a sale price and a recipe.
    const salePrice = readNumber(p['Sale Price'] || '');
    const income = sum(done.filter((r) => r.amount > 0).map((r) => r.amount));
    const materialSpend = cost === null ? null : produced * cost;
    return {
      id: p['Cat ID'],
      name: p.Name,
      tentacle: p.Tentacle,
      unitCost: cost,
      salePrice,
      profit: salePrice === null || cost === null ? null : Math.round((salePrice - cost) * 1000) / 1000,
      // What the stock would sell for at the sale price.
      potential: salePrice === null ? null : Math.round(salePrice * Math.max(0, stock) * 100) / 100,
      incomplete,
      produced,
      sold: -sum(done.filter((r) => r.quantity < 0).map((r) => r.quantity)),
      income,
      materialSpend,
      // What the product has made overall: its income less what its materials cost.
      netProfit: materialSpend === null ? null : Math.round((income - materialSpend) * 100) / 100,
      stock,
      available,
      onOrder,
    };
  });

  const money = (list) => {
    const amounts = list.filter((r) => r.amount !== null);
    const inOf = (l) => sum(l.filter((r) => r.amount > 0).map((r) => r.amount));
    const outOf = (l) => -sum(l.filter((r) => r.amount < 0).map((r) => r.amount));
    const ok = amounts.filter(approved);
    const waiting = amounts.filter(pending);
    return { in: inOf(ok), out: outOf(ok), health: inOf(ok) - outOf(ok), pendingIn: inOf(waiting), pendingOut: outOf(waiting) };
  };
  // Each tentacle's own money, then with everything under it added.
  const under = (id) => [id, ...tree.filter((t) => same(t.parent || '', id)).flatMap((t) => under(t.id))];
  const tentacles = tree.map((t) =>
    Object.assign({ id: t.id, name: t.name, level: t.level }, money(lines.filter((r) => same(r.Tentacle, t.id))), {
      total: money(lines.filter((r) => under(t.id).some((id) => same(id, r.Tentacle)))).health,
    })
  );
  // Lines for a tentacle that isn't in Tentacles.csv still count, on a row of their own.
  const unknown = [...new Set(lines.map((r) => r.Tentacle).filter((id) => id && !tree.some((t) => same(t.id, id))))];
  unknown.forEach((id) => {
    const own = money(lines.filter((r) => same(r.Tentacle, id)));
    tentacles.push(Object.assign({ id, name: id, level: 0, unknown: true }, own, { total: own.health }));
  });
  const history = healthHistory(lines, tentacles, tree);
  const series = recurringSeries(lines, isoDate(today));
  const lastOf = (values) => (values.length ? values[values.length - 1] : 0);
  // Overall, and for each tentacle on the chart from its own months and payments.
  history.projection =
    history.dates.length || series.length
      ? Object.assign(projectionOf(lastOf(history.overall), history.months, today, series), {
          tentacles: history.tentacles.map((t) =>
            Object.assign(
              { id: t.id },
              projectionOf(
                lastOf(t.health),
                t.months,
                today,
                series.filter((s) => same(chartTentacleOf(tree, s.tentacle), t.id))
              )
            )
          ),
        })
      : null;
  const directors = directorAccounts(tables, lines);
  const revshares = revenueShares(tables, lines);
  return { totals: withOwed(money(lines), directors, revshares), tentacles, materials, products, recipes: recipeLines, history, directors, revshares };
}

// Rounded to the penny, never -0, so an empty sum shows as £0.
const pennies = (n) => Math.round(n * 100) / 100 || 0;
// Transaction lines with their amounts read, for the functions below when not given them.
const amountsOf = (tables) => rowsOf(tables, 'transactions').map((r) => Object.assign(r, { amount: readNumber(r.Amount), quantity: readNumber(r.Quantity) }));
const linkedTo = (table, id) => (r) => {
  const linked = linkedType(r.Type);
  return Boolean(linked) && linked.table === table && same(linked.id, id);
};

// Each director's account, one per row of Directors.csv, from the Approved Director-<ID> lines:
// money they put in (deposited), money they took out (withdrawn, as a positive figure), and what
// the business owes them (owed: deposited less withdrawn, negative when they owe the business).
function directorAccounts(tables, lines = amountsOf(tables)) {
  return rowsOf(tables, 'directors').map((d) => {
    const own = lines.filter((r) => approved(r) && r.amount !== null && linkedTo('directors', d['Director ID'])(r));
    const deposited = pennies(sum(own.filter((r) => r.amount > 0).map((r) => r.amount)));
    const withdrawn = pennies(-sum(own.filter((r) => r.amount < 0).map((r) => r.amount)));
    return { id: d['Director ID'], name: d.Name, deposited, withdrawn, owed: pennies(deposited - withdrawn) };
  });
}

// Every transaction with a line for the director (its Director-<ID> Type), with all of that
// transaction's lines, newest first, for the Director accounts page. Pending ones too, as each
// line's Status shows. `own` marks the director's own lines.
function directorTransactions(tables, id) {
  const lines = rowsOf(tables, 'transactions');
  const keyOf = (r) => String(r['Transaction ID']).trim().toLowerCase();
  const isOwn = linkedTo('directors', id);
  const ids = new Set(lines.filter((r) => keyOf(r) && isOwn(r)).map(keyOf));
  const groups = new Map();
  lines.filter((r) => ids.has(keyOf(r))).forEach((r) => {
    if (!groups.has(keyOf(r))) groups.set(keyOf(r), []);
    groups.get(keyOf(r)).push(Object.assign({}, r, { own: isOwn(r) }));
  });
  return [...groups.values()]
    .map((group) => ({ id: group[0]['Transaction ID'], date: group[0]['Date Added'], lines: group }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// What each revenue share has earned, been paid and is still owed, one per row of
// RevenueShares.csv. Only Approved lines count.
//   Earned: every sale of its release, from its Date Added to its Expiry Date, less that sale's
//   part of its order's costs, times the share: Physical for a Product line, Digital for a
//   Digital one. An order is the lines with one Transaction ID; its costs are its money-out
//   lines with no Release and no Type (postage, card fees), shared between its sales by amount.
//   So a £10 CD with £2 postage and £0.50 fees, at 50%, earns £3.75.
//   Paid: the money out on its RevSplit-<ID> lines, as a positive figure. Owed: earned less paid.
function revenueShares(tables, lines = amountsOf(tables)) {
  const shares = rowsOf(tables, 'revshares');
  if (!shares.length) return [];
  const ok = lines.filter((r) => approved(r) && r.amount !== null);
  // A sale: money in on a Product line with stock going out, or on a Digital line. It's for its
  // Release or, without one, a product's Item, as on Top releases.
  const kindOf = (r) => (r.amount > 0 && same(r.Type, 'product') && r.quantity < 0 ? 'physical' : r.amount > 0 && same(r.Type, 'digital') ? 'digital' : null);
  const sales = [];
  const orders = new Map();
  ok.forEach((r) => {
    const key = String(r['Transaction ID']).toLowerCase();
    if (!orders.has(key)) orders.set(key, []);
    orders.get(key).push(r);
  });
  for (const order of orders.values()) {
    const sold = order.filter((r) => kindOf(r) && (r.Release || r.Item));
    if (!sold.length) continue;
    const costs = -sum(order.filter((r) => r.amount < 0 && !r.Release && !String(r.Type || '').trim()).map((r) => r.amount));
    const income = sum(sold.map((r) => r.amount));
    sold.forEach((r) => sales.push({ release: r.Release || r.Item, kind: kindOf(r), date: r['Date Added'], net: r.amount - (costs * r.amount) / income }));
  }
  return shares.map((s) => {
    const share = { physical: readPercent(s['Physical Share'] || '0') || 0, digital: readPercent(s['Digital Share'] || '0') || 0 };
    const counted = sales.filter((sale) => same(sale.release, s['Catalog ID']) && (!s['Date Added'] || sale.date >= s['Date Added']) && (!s['Expiry Date'] || sale.date <= s['Expiry Date']));
    const earned = pennies(sum(counted.map((sale) => (sale.net * share[sale.kind]) / 100)));
    const paid = pennies(-sum(ok.filter(linkedTo('revshares', s['RevSplit ID'])).map((r) => r.amount)));
    return { id: s['RevSplit ID'], release: s['Catalog ID'], recipient: s.Recipient, earned, paid, owed: pennies(earned - paid) };
  });
}

// The money totals with what's owed added to the pending figures: a director the business owes,
// or a revenue share not yet paid, is money still to go out; a director who owes the business,
// or a share paid too much, money still to come in. `owed` says how much of each came from where.
function withOwed(totals, directors, revshares) {
  const owedIn = (list) => pennies(-sum(list.filter((x) => x.owed < 0).map((x) => x.owed)));
  const owedOut = (list) => pennies(sum(list.filter((x) => x.owed > 0).map((x) => x.owed)));
  const owed = { directorsIn: owedIn(directors), directorsOut: owedOut(directors), sharesIn: owedIn(revshares), sharesOut: owedOut(revshares) };
  return Object.assign({}, totals, {
    pendingIn: pennies(totals.pendingIn + owed.directorsIn + owed.sharesIn),
    pendingOut: pennies(totals.pendingOut + owed.directorsOut + owed.sharesOut),
    owed,
  });
}

// The releases that have made the most from sales, best first, from Approved lines with money in:
//   physical: a Product line with stock going out. It's for the line's Release or, without one,
//   its Item when the product's Cat ID is also a catalog number.
//   digital: a Digital line with a Release.
// Releases with no sales, and any not in a catalog (`tables.releases`), are left out. `shares` is
// what its revenue shares have been paid and are still owed, added up.
const TOP_RELEASES = 3;
// A release's revenue shares added up, as { shares: { paid, owed } }, or nothing without any.
function sharesOf(shares, id) {
  const own = shares.filter((s) => same(s.release, id));
  return own.length ? { shares: { paid: pennies(sum(own.map((s) => s.paid))), owed: pennies(sum(own.map((s) => s.owed))) } } : {};
}
function topReleases(tables, count = TOP_RELEASES) {
  const shares = revenueShares(tables);
  const paid = records(tables.transactions, 'transactions')
    .map((r) => Object.assign(r, { amount: readNumber(r.Amount), quantity: readNumber(r.Quantity) }))
    .filter((r) => approved(r) && r.amount > 0);
  const physical = paid.filter((r) => same(r.Type, 'product') && r.quantity < 0);
  const digital = paid.filter((r) => same(r.Type, 'digital'));
  return (tables.releases || [])
    .map((release) => {
      const discs = physical.filter((r) => same(r.Release || r.Item, release.id));
      const downloads = digital.filter((r) => same(r.Release, release.id));
      const income = (list) => pennies(sum(list.map((r) => r.amount)));
      return Object.assign({}, release, {
        digital: { sales: downloads.length, income: income(downloads) },
        physical: { sold: -sum(discs.map((r) => r.quantity)) || 0, income: income(discs) },
        total: income(discs.concat(downloads)),
      }, sharesOf(shares, release.id));
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, count);
}

// A rough projection of the six months after this one: each month's money in and out are the
// same month's of last year (from `history`, the { month, in, out } list), plus 10% of the
// average monthly profit over the six whole months before this one (`growth`: as money in when
// it's a profit, as money out when it's a loss), plus each repeating payment in `series`
// falling due that month. What's left is added to the health so far.
const PROJECTION_MONTHS = 6;
const PROFIT_MONTHS = 6;
const PROFIT_SHARE = 0.1;
// The YYYY-MM `count` months from `year` and `month` (1–12), `step` apart: +1 forwards, -1 back.
function monthsFrom(year, month, count, step) {
  return Array.from({ length: count }, () => {
    month += step;
    if (month > 12) [month, year] = [1, year + 1];
    if (month < 1) [month, year] = [12, year - 1];
    return year + '-' + String(month).padStart(2, '0');
  });
}
// The average monthly profit (in less out) over the PROFIT_MONTHS whole months before `month`
// of `year`, and the share of it a projected month adds. A month with no lines is a month with
// no profit, so it still counts towards the average.
function recentProfit(history, year, month) {
  const profitOf = (name) => {
    const m = history.find((h) => h.month === name);
    return m ? m.in - m.out : 0;
  };
  const averageProfit = monthsFrom(year, month, PROFIT_MONTHS, -1).reduce((sum, name) => sum + profitOf(name), 0) / PROFIT_MONTHS;
  return { averageProfit, growth: averageProfit * PROFIT_SHARE };
}

// The same month a year before `name` (YYYY-MM), and its money in and out ({ in: 0, out: 0 } if none).
function sameMonthLastYear(history, name) {
  const lastYear = Number(name.slice(0, 4)) - 1 + name.slice(4);
  return { lastYear, before: history.find((m) => m.month === lastYear) || { in: 0, out: 0 } };
}

function projectionOf(start, history, today, series = []) {
  const pennies = (n) => Math.round(n * 100) / 100 || 0;
  const [year, month] = [today.getFullYear(), today.getMonth() + 1];
  const names = monthsFrom(year, month, PROJECTION_MONTHS, 1);
  const { averageProfit, growth } = recentProfit(history, year, month);
  const due = recurringByMonth(series, names);
  let value = start;
  const months = names.map((name, i) => {
    const { lastYear, before } = sameMonthLastYear(history, name);
    const moneyIn = before.in + Math.max(growth, 0) + due[i].in;
    const moneyOut = before.out + Math.max(-growth, 0) + due[i].out;
    value += moneyIn - moneyOut;
    return {
      month: name,
      lastYear: { month: lastYear, in: before.in, out: before.out },
      growth: pennies(growth),
      in: pennies(moneyIn),
      out: pennies(moneyOut),
      recurringIn: pennies(due[i].in),
      recurringOut: pennies(due[i].out),
      value: pennies(value),
    };
  });
  return { start, averageProfit: pennies(averageProfit), months };
}

// ---------- repeating payments ----------

const isoDate = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

// A payment not confirmed this long after it was expected has stopped: a Monthly one 6 weeks
// after its last line, an Annual one 6 weeks after its due date.
const LAPSE_DAYS = 42;

// Monthly and Annual lines repeat. A payment's lines share its Tentacle and Notes, and the latest
// of them (by date, then place in the file) says when the next is due: a month or a year on. If
// that latest line isn't Monthly or Annual, or it has lapsed by `today` (YYYY-MM-DD), the payment
// has stopped. `lines` are records with `amount`; lines without a date or amount are left out.
function recurringSeries(lines, today) {
  const keyOf = (r) => String(r.Tentacle || '').trim().toLowerCase() + '|' + String(r.Notes || '').trim().toLowerCase();
  const dated = lines.filter((r) => r.amount !== null && /^\d{4}-\d{2}-\d{2}$/.test(r['Date Added'] || ''));
  const keys = new Set(dated.filter((r) => recurringMonths(r.Type)).map(keyOf));
  const latest = new Map();
  dated.forEach((r) => {
    const key = keyOf(r);
    if (!keys.has(key)) return;
    const was = latest.get(key);
    if (!was || r['Date Added'] > was['Date Added'] || (r['Date Added'] === was['Date Added'] && r.index > was.index)) latest.set(key, r);
  });
  return [...latest.values()]
    .filter((r) => recurringMonths(r.Type))
    .map((r) => {
      const months = recurringMonths(r.Type);
      const due = addPeriod(r['Date Added'], months, 'M');
      const lapses = addPeriod(months === 1 ? r['Date Added'] : due, LAPSE_DAYS, 'D');
      return { id: r['Transaction ID'], index: r.index, supplier: r['Supplier ID'] || '', release: r.Release || '', tentacle: r.Tentacle, type: r.Type, notes: r.Notes, amount: r.amount, last: r['Date Added'], months, due, lapses };
    })
    .filter((s) => !today || today <= s.lapses);
}

// Each month's money in and out from the payments falling due in it, for the months named
// (YYYY-MM, in order).
function recurringByMonth(series, months) {
  const totals = months.map(() => ({ in: 0, out: 0 }));
  if (!months.length) return totals;
  const last = months[months.length - 1];
  series.forEach((s) => {
    for (let date = s.due; date.slice(0, 7) <= last; date = addPeriod(date, s.months, 'M')) {
      const at = months.indexOf(date.slice(0, 7));
      if (at === -1) continue;
      if (s.amount > 0) totals[at].in += s.amount;
      else totals[at].out -= s.amount;
    }
  });
  return totals;
}

// The payments due within `days` of `today` (YYYY-MM-DD), or overdue but not lapsed: each one's
// next line, estimated from its latest, for the Transactions page to offer at the top.
const ESTIMATE_DAYS = 7;
function recurringEstimates(tables, today, days = ESTIMATE_DAYS) {
  const lines = records(tables.transactions, 'transactions').map((r) => Object.assign(r, { amount: readNumber(r.Amount) }));
  const until = addPeriod(today, days, 'D');
  return recurringSeries(lines, today)
    .filter((s) => s.due <= until)
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.index - b.index))
    .map((s) => ({
      from: s.id,
      due: s.due,
      overdue: s.due < today,
      values: { 'Date Added': s.due, 'Supplier ID': s.supplier, Tentacle: s.tentacle, Release: s.release, Amount: s.amount.toFixed(2), Type: s.type, Notes: s.notes },
    }));
}

// The tentacle a chart line is for: the tentacle itself, or its ancestor on the chart's last level.
const CHART_LEVELS = 3;
function chartTentacleOf(tree, id) {
  let t = tree.find((o) => same(o.id, id));
  while (t && t.level >= CHART_LEVELS) t = tree.find((o) => same(o.id, t.parent || ''));
  return t ? t.id : id;
}

// Financial health over time: on each date with an Approved amount, the health so far, overall
// and for each tentacle's own lines (as its Health column, but see below), plus each month's money in and out,
// overall and for each tentacle, so the page can leave a hidden tentacle out of the bars.
// The chart has a line for each of the top three levels of tentacles: anything deeper counts
// towards its ancestor on the third level (chartTentacleOf). Lines without a usable date are left out.
function healthHistory(lines, tentacles, tree) {
  const chartTentacle = (id) => chartTentacleOf(tree, id);
  const dated = lines.filter((r) => approved(r) && r.amount !== null && /^\d{4}-\d{2}-\d{2}$/.test(r['Date Added'] || ''));
  const dates = [...new Set(dated.map((r) => r['Date Added']))].sort();
  const pennies = (n) => Math.round(n * 100) / 100 || 0; // never -0
  const runningHealth = (list) => {
    let health = 0;
    return dates.map((date) => {
      health += sum(list.filter((r) => r['Date Added'] === date).map((r) => r.amount));
      return pennies(health);
    });
  };
  // Every month from the first with a line to the last, empty ones included.
  const months = [];
  if (dates.length) {
    const last = dates[dates.length - 1].slice(0, 7);
    for (let [y, m] = dates[0].slice(0, 7).split('-').map(Number); ; m === 12 ? ((m = 1), y++) : m++) {
      months.push(y + '-' + String(m).padStart(2, '0'));
      if (months[months.length - 1] === last) break;
    }
  }
  const monthly = (list) =>
    months.map((month) => {
      const within = list.filter((r) => r['Date Added'].startsWith(month));
      return { month, in: pennies(sum(within.filter((r) => r.amount > 0).map((r) => r.amount))), out: pennies(-sum(within.filter((r) => r.amount < 0).map((r) => r.amount))) };
    });
  return {
    dates,
    months: monthly(dated),
    overall: runningHealth(dated),
    tentacles: tentacles
      .filter((t) => t.level < CHART_LEVELS)
      .map((t) => ({ id: t.id, name: t.name, level: t.level, lines: dated.filter((r) => same(chartTentacle(r.Tentacle), t.id)) }))
      .filter((t) => t.lines.length)
      .map((t) => ({ id: t.id, name: t.name, level: t.level, health: runningHealth(t.lines), months: monthly(t.lines) })),
  };
}

// ---------- a month's report ----------

// How many months before this one the report can show.
const REPORT_MONTHS = 6;
// The months the report offers, newest first: this one (to `today`, a Date) and those before it.
function reportMonths(today = new Date()) {
  const thisMonth = isoDate(today).slice(0, 7);
  const [year, month] = thisMonth.split('-').map(Number);
  return [thisMonth].concat(monthsFrom(year, month, REPORT_MONTHS, -1));
}

// The Financial Overview's Report tab: one month (`month`, YYYY-MM) day by day, from Approved
// lines: its money in and out beside the month before's, the overall health each day, each
// tentacle's own money, the products sold, and the money out by supplier. While it's this month
// (`today`, a Date), the days run to today and a projection carries the health on to its end: as the Overview's projection, last year's same
// month plus 10% of the recent average profit, spread evenly over the days left, with each
// repeating payment on its due date.
function monthlyReport(tables, tree, month, today = new Date()) {
  const pennies = (n) => Math.round(n * 100) / 100 || 0;
  const todayIso = isoDate(today);
  const thisMonth = todayIso.slice(0, 7);
  const months = reportMonths(today);
  const [y, m] = month.split('-').map(Number);
  const previous = monthsFrom(y, m, 1, -1)[0];
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dayList = Array.from({ length: daysIn }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const current = month === thisMonth;
  const shownDays = current ? dayList.filter((d) => d <= todayIso) : dayList;

  const lines = records(tables.transactions, 'transactions').map((r) => Object.assign(r, { amount: readNumber(r.Amount), quantity: readNumber(r.Quantity) }));
  const dated = lines.filter((r) => r.amount !== null && /^\d{4}-\d{2}-\d{2}$/.test(r['Date Added'] || ''));
  const ok = dated.filter(approved);
  const within = (list, prefix) => list.filter((r) => r['Date Added'].startsWith(prefix));
  const inOf = (list) => pennies(sum(list.filter((r) => r.amount > 0).map((r) => r.amount)));
  const outOf = (list) => pennies(-sum(list.filter((r) => r.amount < 0).map((r) => r.amount)));
  const moneyOf = (list) => ({ in: inOf(list), out: outOf(list), health: pennies(inOf(list) - outOf(list)) });

  const monthLines = within(ok, month);
  const waiting = within(dated.filter(pending), month);
  const totals = Object.assign(moneyOf(monthLines), { pendingIn: inOf(waiting), pendingOut: outOf(waiting) });

  // The health at the end of each day shown, carried on from where it stood when the month began.
  const running = (list) => {
    let health = sum(list.filter((r) => r['Date Added'] < month + '-01').map((r) => r.amount));
    const start = pennies(health);
    const values = shownDays.map((day) => pennies((health += sum(list.filter((r) => r['Date Added'] === day).map((r) => r.amount)))));
    return { start, values };
  };
  const days = shownDays.map((day) => Object.assign({ date: day }, moneyOf(monthLines.filter((r) => r['Date Added'] === day))));
  const overall = running(ok);

  // Each tentacle's own money this month, in menu order, then any not in Tentacles.csv.
  const unknown = [...new Set(monthLines.map((r) => r.Tentacle).filter((id) => id && !tree.some((t) => same(t.id, id))))];
  const tentacles = tree
    .map((t) => Object.assign({ id: t.id, name: t.name, level: t.level }, moneyOf(monthLines.filter((r) => same(r.Tentacle, t.id)))))
    .concat(unknown.map((id) => Object.assign({ id, name: id, level: 0, unknown: true }, moneyOf(monthLines.filter((r) => same(r.Tentacle, id))))));

  // Products sold: Approved product lines taking stock out, with what they brought in.
  const productList = records(tables.products, 'products');
  const sold = new Map();
  monthLines
    .filter((r) => same(r.Type, 'product') && r.quantity !== null && r.quantity < 0)
    .forEach((r) => {
      const key = r.Item.toLowerCase();
      const entry = sold.get(key) || { id: r.Item, quantity: 0, income: 0 };
      entry.quantity -= r.quantity;
      if (r.amount > 0) entry.income += r.amount;
      sold.set(key, entry);
    });
  const products = [...sold.values()]
    .map((p) => {
      const found = productList.find((row) => same(row['Cat ID'], p.id)) || {};
      return { id: found['Cat ID'] || p.id, name: found.Name || '', tentacle: found.Tentacle || '', quantity: p.quantity, income: pennies(p.income) };
    })
    .sort((a, b) => b.quantity - a.quantity || a.id.localeCompare(b.id));

  // The month's money out, added up for each supplier, largest first; lines with no supplier are
  // Other, last. A Supplier ID not in Suppliers.csv keeps its own group, without a name.
  const supplierList = records(tables.suppliers, 'suppliers');
  const paid = new Map();
  monthLines
    .filter((r) => r.amount < 0)
    .forEach((r) => {
      const id = (r['Supplier ID'] || '').trim();
      const key = id.toLowerCase();
      if (!paid.has(key)) {
        const found = id && supplierList.find((s) => same(s['Supplier ID'], id));
        paid.set(key, { supplier: found ? found['Supplier ID'] : id, supplierName: id ? (found && found.Name) || '' : 'Other', out: 0 });
      }
      paid.get(key).out -= r.amount;
    });
  const expenses = [...paid.values()]
    .map((e) => Object.assign(e, { out: pennies(e.out) }))
    .sort((a, b) => !a.supplier - !b.supplier || b.out - a.out || a.supplier.localeCompare(b.supplier));

  // This month's projection, from the day after today to the month's end.
  let projection = null;
  const left = current ? dayList.filter((d) => d > todayIso) : [];
  if (left.length) {
    const history = healthHistory(lines, tree, tree);
    const series = recurringSeries(lines, todayIso);
    const project = (start, monthsList, own) => {
      const { growth } = recentProfit(monthsList, y, m);
      const { before } = sameMonthLastYear(monthsList, month);
      const dailyIn = (before.in + Math.max(growth, 0)) / daysIn;
      const dailyOut = (before.out + Math.max(-growth, 0)) / daysIn;
      // Each repeating payment on the days it falls due.
      const dueOn = (day) => own.flatMap((s) => {
        const hits = [];
        for (let date = s.due; date <= day; date = addPeriod(date, s.months, 'M')) if (date === day) hits.push(s.amount);
        return hits;
      });
      let value = start;
      return left.map((day) => {
        const due = dueOn(day);
        const moneyIn = dailyIn + sum(due.filter((a) => a > 0));
        const moneyOut = dailyOut - sum(due.filter((a) => a < 0));
        value += moneyIn - moneyOut;
        return { date: day, in: pennies(moneyIn), out: pennies(moneyOut), value: pennies(value) };
      });
    };
    const last = overall.values.length ? overall.values[overall.values.length - 1] : overall.start;
    projection = { days: project(last, history.months, series) };
  }

  return {
    month,
    months,
    thisMonth,
    previous: Object.assign({ month: previous }, moneyOf(within(ok, previous))),
    totals,
    days,
    overall,
    tentacles,
    products,
    expenses,
    expenseTotal: pennies(sum(expenses.map((e) => e.out))),
    projection,
  };
}

// ---------- compatibility ----------

// Old headings, and what they're called now.
const OLD_HEADINGS = { products: { Entity: 'Tentacle' }, transactions: { Entity: 'Tentacle' } };

// What's wrong with a file's headings. `fixable` when Fix issues can sort it out.
function headingProblems(columns, name) {
  const problems = [];
  const has = (h) => columns.some((c) => same(c, h));
  const old = OLD_HEADINGS[name] || {};
  for (const column of TABLES[name].columns) {
    if (has(column.name)) continue;
    const from = Object.keys(old).find((h) => old[h] === column.name && has(h));
    problems.push(
      from
        ? { text: `The ${from} column should be called ${column.name}`, kind: 'fixable' }
        : { text: `There's no ${column.name} column. Fix issues adds it${column.fallback ? `, with ${column.fallback} on every row` : ', blank on every row'}`, kind: 'fixable' }
    );
  }
  if (name === 'transactions' && has('Direction'))
    problems.push({ text: 'The Direction column is no longer used: an Amount is positive for money in and negative for money out. Fix issues makes each Out amount negative and removes the column', kind: 'fixable' });
  return problems;
}

// The file with its headings fixed: old names renamed, a Direction column turned into signed
// amounts, and missing columns added in their place. Columns of the user's own are kept, after.
function fixHeadings(text, name) {
  const { columns, rows } = parseTable(text, name);
  const old = OLD_HEADINGS[name] || {};
  const named = columns.map((h) => {
    const from = Object.keys(old).find((o) => same(o, h));
    return from && !columns.some((c) => same(c, old[from])) ? old[from] : h;
  });
  const direction = name === 'transactions' ? named.findIndex((h) => same(h, 'Direction')) : -1;
  const amountAt = named.findIndex((h) => same(h, 'Amount'));
  const signed = rows.map((row) => {
    if (direction === -1 || amountAt === -1 || !same(row[direction], 'out')) return row;
    const n = readNumber(row[amountAt]);
    return n === null ? row : Object.assign(row.slice(), { [amountAt]: (-Math.abs(n)).toFixed(2) });
  });
  const keep = named.map((h, i) => i).filter((i) => i !== direction);
  const own = keep.filter((i) => !TABLES[name].columns.some((c) => same(c.name, named[i])));
  const headings = TABLES[name].columns.map((c) => c.name).concat(own.map((i) => named[i]));
  const out = signed.map((row) =>
    TABLES[name].columns
      .map((c) => {
        const i = named.findIndex((h) => same(h, c.name));
        return i === -1 ? c.fallback || '' : row[i];
      })
      .concat(own.map((i) => row[i]))
  );
  return catalogText(text, headings, out);
}

// Rows that break the rules, as messages. The dashboard won't write them, but files edited by
// hand can have them. Lines whose sign looks wrong are only warnings: a refund is allowed.
function rowProblems(tables, tentacleIds) {
  const problems = Object.fromEntries(TABLE_NAMES.map((n) => [n, []]));
  for (const name of TABLE_NAMES) {
    if (!tables[name]) continue;
    const all = records(tables[name], name, true);
    const idName = idColumn(name);
    if (!TABLES[name].grouped) {
      const repeated = [...new Set(all.map((r) => r[idName].toLowerCase()).filter((id, i, list) => id && list.indexOf(id) !== i))];
      repeated.forEach((id) => problems[name].push(`${all.find((r) => r[idName].toLowerCase() === id)[idName]} is on more than one row`));
    }
    all.forEach((r) => {
      const others = all.filter((o) => o.index !== r.index);
      const row = Object.assign({}, r);
      // Grouped rows are checked against lines before them only, so a clash is listed once.
      const error = rowError(name, row, TABLES[name].grouped ? others.filter((o) => o.index < r.index) : others.filter((o) => !same(o[idName], r[idName])), tables, tentacleIds);
      if (error) problems[name].push(`Row ${r.index + 1}${r[idName] ? ` (${r[idName]})` : ''}: ${error.replace(/\.$/, '')}`);
    });
  }
  records(tables.transactions, 'transactions').forEach((r) => {
    const amount = readNumber(r.Amount);
    const quantity = readNumber(r.Quantity);
    if (amount === null || quantity === null || !amount) return;
    const where = `Row ${r.index + 1} (${r['Transaction ID']})`;
    if (same(r.Type, 'material') && quantity > 0 && amount > 0) problems.transactions.push(`${where} buys ${r.Item} but its Amount is money in. A purchase's Amount should be negative`);
    if (same(r.Type, 'product') && quantity > 0 && amount > 0) problems.transactions.push(`${where} adds ${r.Item} to stock but its Amount is money in. Should the Quantity be negative, for a sale?`);
    if (same(r.Type, 'product') && quantity < 0 && amount < 0) problems.transactions.push(`${where} sells ${r.Item} but its Amount is money out. A sale's Amount should be positive`);
  });
  return problems;
}

module.exports = {
  TABLES,
  TABLE_NAMES,
  idColumn,
  parseTable,
  records,
  readNumber,
  nextId,
  usesOf,
  editInventoryCsv,
  inventoryFigures,
  topReleases,
  directorAccounts,
  directorTransactions,
  revenueShares,
  linkedType,
  readPercent,
  monthlyReport,
  reportMonths,
  recurringSeries,
  recurringEstimates,
  headingProblems,
  fixHeadings,
  rowProblems,
};
