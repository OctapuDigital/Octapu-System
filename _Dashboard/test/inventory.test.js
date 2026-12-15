// Inventory: editing the CSVs, the figures worked out from them, and Compatibility's checks.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTable, nextId, editInventoryCsv, inventoryFigures, topReleases, directorAccounts, directorTransactions, revenueShares, recurringEstimates, monthlyReport, reportMonths, headingProblems, fixHeadings, rowProblems } = require('../inventory');
const { formatMoney, formatQuantity, inventoryView, stockWarning } = require('../public/js/rules');

const FILES = {
  suppliers: 'Date Added,Supplier ID,Name,Links,Notes\r\n2026-07-20,S001,Bob,https://bob.example,\r\n2026-08-14,S002,Sandburger,,\r\n',
  materials: 'Date Added,Mat ID,Name,Supplier,Notes\r\n2026-08-14,M1,Sand Buns,S002,\r\n2026-08-14,M2,Sand Burgers,S002,\r\n',
  products: 'Date Added,Cat ID,Tentacle,Name,Notes\r\n2026-08-14,RLC001,LABEL,Sandburgers,\r\n2026-08-14,RLC002,LABEL,Meal deal,\r\n',
  recipes:
    'Date Added,Recipe ID,Cat ID,Mat Type,Mat ID,Quantity\r\n' +
    '2026-08-14,RP1,RLC001,Material,M1,1\r\n2026-08-14,RP1,RLC001,Material,M2,2\r\n' +
    '2026-08-14,RP2,RLC002,Product,RLC001,2\r\n',
  transactions:
    'Date Added,Transaction ID,Tentacle,Amount,Type,Item,Quantity,Status,Notes\r\n' +
    '2026-08-14,TRA0001,LABEL,4.54,Product,RLC001,-1,Approved,Web order\r\n' +
    '2026-08-14,TRA0001,LABEL,-1.54,,,,Approved,Postage\r\n' +
    '2026-08-10,TRA0002,LABEL,-10.00,Material,M1,10,Approved,Old restock\r\n' +
    '2026-08-15,TRA0003,LABEL,-34.32,Material,M1,20,Pending,Material Restock\r\n' +
    '2026-08-15,TRA0004,LABEL,-5.00,Material,M2,10,Approved,\r\n' +
    '2026-08-15,TRA0005,LABEL,0,Product,RLC001,5,Approved,Made a batch\r\n' +
    '2026-08-16,TRA0006,MUSART,134.32,,,,Approved,Gig Payment\r\n',
};
const TREE = [
  { id: 'LABEL', name: 'Label', parent: null, level: 0 },
  { id: 'MUSART', name: 'Musician', parent: 'LABEL', level: 1 },
];
const TENTACLES = TREE.map((t) => t.id);
const tables = (files = FILES) => Object.fromEntries(Object.entries(files).map(([name, text]) => [name, parseTable(text, name)]));
const edit = (name, body, files = FILES) => editInventoryCsv(files[name], name, body, tables(files), TENTACLES);
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const nearPenny = (a, b) => assert.ok(Math.abs(a - b) <= 0.005 + 1e-9, `${a} is not ${b} to the penny`);

test('nextId follows the prefix and width the rows use', () => {
  const t = tables();
  assert.equal(nextId('suppliers', t.suppliers), 'S003');
  assert.equal(nextId('materials', t.materials), 'M3');
  assert.equal(nextId('products', t.products), 'RLC003');
  assert.equal(nextId('transactions', t.transactions), 'TRA0007');
  assert.equal(nextId('recipes', parseTable(null, 'recipes')), 'RP1');
});

test('a new row gets the next ID, and an ID in use is refused', () => {
  const added = edit('suppliers', { action: 'add', values: { 'Date Added': '2026-09-01', Name: 'New' } });
  assert.match(added.text, /2026-09-01,S003,New,,\r\n$/);
  assert.match(edit('suppliers', { action: 'add', values: { 'Supplier ID': 's001', Name: 'Again' } }).error, /already in use/);
  assert.match(edit('transactions', { action: 'add', values: { 'Transaction ID': 'TRA0001', Tentacle: 'LABEL', Amount: '1' } }).error, /Add a line/);
});

test('a missing file is written with its headings', () => {
  const { text } = editInventoryCsv(null, 'suppliers', { action: 'add', values: { Name: 'First' } }, tables(), TENTACLES);
  assert.equal(text, 'Date Added,Supplier ID,Type,Name,Links,Notes\r\n,S001,,First,,\r\n');
});

test('Add a line keeps the ID and goes after the group', () => {
  const { text } = edit('transactions', { action: 'line', index: 0, id: 'TRA0001', values: { Tentacle: 'label', Amount: '£-2', Status: '' } });
  const rows = parseTable(text, 'transactions').rows;
  assert.deepEqual(rows[2].slice(1, 4), ['TRA0001', 'LABEL', '-2.00']);
  assert.equal(rows[2][7], 'Approved'); // Status's usual value
  assert.equal(rows[3][1], 'TRA0002');
});

test('references, types and quantities are checked', () => {
  const line = (values) => edit('transactions', { action: 'add', values: Object.assign({ Tentacle: 'LABEL', Amount: '-1' }, values) }).error;
  assert.match(line({ Tentacle: 'NOPE' }), /isn't a tentacle/);
  assert.match(line({ Amount: 'lots' }), /Amount needs a number/);
  assert.match(line({ Type: 'Material', Item: 'RLC001', Quantity: '1' }), /RLC001 isn't in Materials/);
  assert.match(line({ Type: 'Material', Item: 'M1' }), /needs a Quantity/);
  assert.match(line({ Item: 'M1', Quantity: '1' }), /Choose a Type/);
  assert.equal(line({ Type: 'material', Item: 'm1', Quantity: '3' }), undefined);
  assert.match(edit('materials', { action: 'add', values: { Name: 'X', Supplier: 'S009' } }).error, /isn't in Suppliers/);
});

test('recipes belong to one product, list each item once and never loop', () => {
  const recipe = (values) => edit('recipes', { action: 'add', values: Object.assign({ 'Mat Type': 'Material', Quantity: '1' }, values) }).error;
  assert.match(recipe({ 'Cat ID': 'RLC001', 'Mat ID': 'M1' }), /already has the recipe RP1/);
  assert.match(edit('recipes', { action: 'line', index: 0, id: 'RP1', values: { 'Cat ID': 'RLC001', 'Mat Type': 'Material', 'Mat ID': 'M1', Quantity: '1' } }).error, /M1 is already in RP1/);
  assert.match(edit('recipes', { action: 'line', index: 0, id: 'RP1', values: { 'Cat ID': 'RLC001', 'Mat Type': 'Product', 'Mat ID': 'RLC002', Quantity: '1' } }).error, /made from RLC001/);
  assert.match(edit('recipes', { action: 'line', index: 0, id: 'RP1', values: { 'Cat ID': 'RLC001', 'Mat Type': 'Material', 'Mat ID': 'M2', Quantity: '0' } }).error, /can't be 0/);
});

test("changing one recipe line's product changes the whole recipe", () => {
  const files = Object.assign({}, FILES, { recipes: FILES.recipes.replace(/2026-08-14,RP2.*\r\n/, '') });
  const { text } = edit('recipes', { action: 'update', index: 1, id: 'RP1', column: 'Cat ID', to: 'RLC002' }, files);
  assert.deepEqual(parseTable(text, 'recipes').rows.map((r) => r[2]), ['RLC002', 'RLC002']);
});

test('a Type and its Item change together', () => {
  const { text } = edit('transactions', { action: 'update', index: 2, id: 'TRA0002', column: 'Type', to: 'Product', more: { Item: 'RLC002', Quantity: '1' } });
  assert.deepEqual(parseTable(text, 'transactions').rows[2].slice(4, 7), ['Product', 'RLC002', '1']);
  assert.match(edit('transactions', { action: 'update', index: 2, id: 'TRA0002', column: 'Type', to: 'Product' }).error, /M1 isn't in Products/);
});

test('a row another table uses keeps its ID and can\'t be deleted', () => {
  assert.match(edit('suppliers', { action: 'delete', index: 1, id: 'S002' }).error, /used by 2 materials/);
  assert.match(edit('materials', { action: 'delete', index: 0, id: 'M1' }).error, /1 recipe line using it and 2 transaction lines/);
  assert.match(edit('materials', { action: 'update', index: 0, id: 'M1', column: 'Mat ID', to: 'M9' }).error, /can't change/);
  assert.ok(edit('suppliers', { action: 'delete', index: 0, id: 'S001' }).text);
  assert.equal(edit('suppliers', { action: 'delete', index: 0, id: 'S002' }).code, 409); // the row moved
  // One line of a transaction goes on its own.
  const rest = parseTable(edit('transactions', { action: 'delete', index: 1, id: 'TRA0001' }).text, 'transactions').rows;
  assert.deepEqual(rest.map((r) => r[1]), ['TRA0001', 'TRA0002', 'TRA0003', 'TRA0004', 'TRA0005', 'TRA0006']);
  assert.equal(rest[0][8], 'Web order');
});

test('figures: materials cost what their latest order did', () => {
  const { materials } = inventoryFigures(tables(), TREE);
  const m1 = materials.find((m) => m.id === 'M1');
  assert.equal(m1.lastSpend, 34.32);
  assert.equal(m1.lastQuantity, 20);
  close(m1.unitCost, 34.32 / 20);
  assert.equal(m1.stock, 10); // the pending order hasn't arrived
  assert.equal(m1.onOrder, 20);
  close(materials.find((m) => m.id === 'M2').unitCost, 0.5);
});

test('figures: products cost their recipe, and count what was made and sold', () => {
  const { products } = inventoryFigures(tables(), TREE);
  const burger = products.find((p) => p.id === 'RLC001');
  close(burger.unitCost, 1.716 + 2 * 0.5);
  assert.equal(burger.incomplete, false);
  assert.equal(burger.produced, 5);
  assert.equal(burger.sold, 1);
  assert.equal(burger.stock, 4);
  assert.equal(burger.income, 4.54);
  close(burger.materialSpend, 5 * 2.716);
  close(burger.netProfit, 4.54 - 5 * 2.716);
  close(products.find((p) => p.id === 'RLC002').unitCost, 2 * 2.716); // made from another product
  const noCost = inventoryFigures(tables(Object.assign({}, FILES, { transactions: FILES.transactions.replace(/.*Material,M2.*\r\n/, '') })), TREE);
  assert.equal(noCost.products[0].incomplete, true);
  // No recipe, no material spend, so no profit to show.
  const noRecipe = inventoryFigures(tables(Object.assign({}, FILES, { recipes: 'Date Added,Recipe ID,Cat ID,Mat Type,Mat ID,Quantity\r\n' })), TREE);
  assert.equal(noRecipe.products[0].netProfit, null);
});

test('figures: money in and out, by tentacle and with sub-tentacles', () => {
  const { totals, tentacles } = inventoryFigures(tables(), TREE);
  close(totals.in, 4.54 + 134.32);
  close(totals.out, 1.54 + 10 + 5);
  close(totals.pendingOut, 34.32);
  const label = tentacles.find((t) => t.id === 'LABEL');
  close(label.health, 4.54 - 16.54);
  close(label.total, 4.54 - 16.54 + 134.32);
  close(tentacles.find((t) => t.id === 'MUSART').health, 134.32);
});

test('figures: health over time, overall and by tentacle, from Approved lines', () => {
  const { history } = inventoryFigures(tables(), TREE);
  assert.deepEqual(history.dates, ['2026-08-10', '2026-08-14', '2026-08-15', '2026-08-16']);
  assert.deepEqual(history.overall, [-10, -7, -12, 122.32]);
  assert.deepEqual(history.months, [{ month: '2026-08', in: 138.86, out: 16.54 }]);
  assert.deepEqual(history.tentacles.map((t) => t.months), [[{ month: '2026-08', in: 4.54, out: 16.54 }], [{ month: '2026-08', in: 134.32, out: 0 }]]);
  // Months between are listed even when empty.
  const later = inventoryFigures(tables(Object.assign({}, FILES, { transactions: FILES.transactions + '2026-10-02,TRA0007,LABEL,-3,,,,Approved,\r\n' })), TREE).history;
  assert.deepEqual(later.months.map((m) => [m.month, m.in, m.out]), [['2026-08', 138.86, 16.54], ['2026-09', 0, 0], ['2026-10', 0, 3]]);
  assert.deepEqual(history.tentacles.map((t) => [t.id, t.health]), [
    ['LABEL', [-10, -7, -12, -12]],
    ['MUSART', [0, 0, 0, 134.32]],
  ]);
});

test('figures: tentacles below the third level count towards their third-level ancestor on the chart', () => {
  const tree = TREE.concat([
    { id: 'MAV', name: 'Videos', parent: 'MUSART', level: 2 },
    { id: 'DEEP', name: 'Deep', parent: 'MAV', level: 3 },
  ]);
  const files = Object.assign({}, FILES, { transactions: FILES.transactions + '2026-08-20,TRA0007,MAV,-2,,,,Approved,\r\n2026-08-21,TRA0008,DEEP,-3,,,,Approved,\r\n' });
  const { history } = inventoryFigures(tables(files), tree);
  assert.deepEqual(history.tentacles.map((t) => [t.id, t.level]), [['LABEL', 0], ['MUSART', 1], ['MAV', 2]]);
  assert.deepEqual(history.tentacles[2].health.slice(-2), [-2, -5]);
  assert.deepEqual(history.tentacles[2].months, [{ month: '2026-08', in: 0, out: 5 }]);
});

test('Compatibility: old headings are named and fixed, and Direction becomes signed amounts', () => {
  const old = 'Date Added,Transaction ID,Entity,Direction,Amount,Type,Item,Quantity,Notes\r\n2026-08-14,TRA0001,LABEL,Out,1.54,,,,Postage\r\n2026-08-14,TRA0002,LABEL,In,4.00,,,,Sale\r\n';
  const problems = headingProblems(parseTable(old, 'transactions').columns, 'transactions').map((p) => p.text);
  // The missing Supplier ID, Release and Status, the Entity column, and Direction.
  assert.equal(problems.length, 5);
  assert.ok(problems.some((p) => /no Release column/.test(p)));
  assert.match(problems[0], /no Supplier ID column/);
  assert.match(problems[1], /Entity column should be called Tentacle/);
  assert.equal(
    fixHeadings(old, 'transactions'),
    'Date Added,Transaction ID,Supplier ID,Tentacle,Release,Amount,Type,Item,Quantity,Status,Notes\r\n2026-08-14,TRA0001,,LABEL,,-1.54,,,,Approved,Postage\r\n2026-08-14,TRA0002,,LABEL,,4.00,,,,Approved,Sale\r\n'
  );
});

test('Compatibility: rows that break the rules, and amounts whose sign looks wrong', () => {
  const files = Object.assign({}, FILES, {
    materials: FILES.materials + '2026-08-14,M1,Again,S009,\r\n',
    transactions: FILES.transactions + '2026-08-20,TRA0007,LABEL,20,Material,M2,5,Approved,\r\n',
  });
  const problems = rowProblems(tables(files), TENTACLES);
  assert.ok(problems.materials.some((p) => /M1 is on more than one row/.test(p)));
  assert.ok(problems.materials.some((p) => /S009 isn't in Suppliers/.test(p)));
  assert.ok(problems.transactions.some((p) => /TRA0007\) buys M2 but its Amount is money in/.test(p)));
  assert.deepEqual(rowProblems(tables(), TENTACLES).transactions, []);
});

test('money and quantities are shown in pounds and without trailing zeros', () => {
  assert.equal(formatMoney(-34.32), '−£34.32');
  assert.equal(formatMoney(1234.5), '£1,234.50');
  assert.equal(formatMoney(1.716, true), '£1.716');
  assert.equal(formatQuantity(-3), '−3');
  assert.equal(formatQuantity(1.5), '1.5');
});

test('a table page: lines grouped by ID, newest first, filtered by line and cut into pages', () => {
  const rows = [
    { index: 0, id: 'TRA0001', date: '2026-08-14', kind: 'credit' },
    { index: 1, id: 'TRA0001', date: '2026-08-14', kind: 'debit' },
    { index: 2, id: 'TRA0002', date: '2026-08-15', kind: 'debit' },
    { index: 3, id: 'TRA0003', date: '2026-08-15', kind: 'credit' },
    { index: 4, id: 'TRA0004', date: '', kind: 'credit' },
  ].map((r) => Object.assign(r, { key: r.date }));
  const ids = (view) => view.groups.map((g) => g.map((r) => r.index).join('+'));

  // Newest first, a same-day tie by the newer ID, and no date last.
  assert.deepEqual(ids(inventoryView(rows, { grouped: true })), ['3', '2', '0+1', '4']);
  assert.deepEqual(ids(inventoryView(rows, { grouped: true, dir: 'asc', oldestTies: true })), ['0+1', '2', '3', '4']);

  // Turning debits off keeps TRA0001 with just its credit line.
  const credits = inventoryView(rows, { grouped: true, keep: (r) => r.kind === 'credit' });
  assert.deepEqual(ids(credits), ['3', '0', '4']);
  assert.equal(credits.shown, 3);
  assert.equal(credits.total, 4);

  // Pages count IDs, not lines, and a page past the end shows the last.
  const paged = inventoryView(rows, { grouped: true, pageSize: 2, page: 9 });
  assert.deepEqual([paged.page, paged.pages, paged.first, ids(paged)], [2, 2, 3, ['0+1', '4']]);

  // Ungrouped, a repeated ID is still its own row; sorting by another column breaks ties newest first.
  const suppliers = [
    { index: 0, id: 'S1', date: '2026-01-01', key: 'Beta' },
    { index: 1, id: 'S2', date: '2026-02-01', key: 'alpha' },
    { index: 2, id: 'S3', date: '2026-03-01', key: 'Alpha' },
  ];
  assert.deepEqual(ids(inventoryView(suppliers, { dir: 'asc' })), ['2', '1', '0']);
});

test('Products: a Sale Price is pounds of £0 or more, and profit per sale is it less the cost per unit', () => {
  const files = Object.assign({}, FILES, {
    products: 'Date Added,Cat ID,Tentacle,Name,Sale Price,Notes\r\n2026-08-14,RLC001,LABEL,Sandburgers,4.50,\r\n2026-08-14,RLC002,LABEL,Meal deal,,\r\n',
  });
  const { products } = inventoryFigures(tables(files), TREE);
  close(products[0].profit, 4.5 - 2.716);
  assert.equal(products[1].profit, null); // no sale price
  const set = (to) => edit('products', { action: 'update', index: 0, id: 'RLC001', column: 'Sale Price', to }, files);
  assert.match(set('£12').text, /RLC001,LABEL,Sandburgers,12\.00,/);
  assert.match(set('1,250.5').text, /RLC001,LABEL,Sandburgers,1250\.50,/);
  assert.match(set('-3').error, /can't be less than £0/);
  assert.match(set('lots').error, /needs a number/);
  // An older file without the column is listed on Compatibility, and fixed with it in place.
  assert.ok(headingProblems(parseTable(FILES.products, 'products').columns, 'products').some((p) => /no Sale Price column/.test(p.text)));
  assert.match(fixHeadings(FILES.products, 'products'), /^Date Added,Cat ID,Supplier ID,Tentacle,Name,Sale Price,Notes\r\n2026-08-14,RLC001,,LABEL,Sandburgers,,\r\n/);
});

test('delete-group takes every line of a transaction, and only grouped tables have it', () => {
  const files = Object.assign({}, FILES, { transactions: FILES.transactions + '2026-08-20,TRA0001,LABEL,-1,,,,Approved,Late fee\r\n' });
  const rest = parseTable(edit('transactions', { action: 'delete-group', index: 1, id: 'TRA0001' }, files).text, 'transactions').rows;
  assert.deepEqual(rest.map((r) => r[1]), ['TRA0002', 'TRA0003', 'TRA0004', 'TRA0005', 'TRA0006']);
  assert.match(edit('transactions', { action: 'delete-group', index: 1, id: 'TRA0002' }, files).error, /changed in the file/);
  assert.equal(edit('suppliers', { action: 'delete-group', index: 0, id: 'S001' }).error, 'Invalid request');
});

test('figures: each recipe line costs its quantity times its material or product cost', () => {
  const { recipes, products } = inventoryFigures(tables(), TREE);
  assert.deepEqual(recipes.map((r) => r.id), ['RP1', 'RP1', 'RP2']);
  close(recipes[0].lineCost, 1.716);
  close(recipes[1].lineCost, 2 * 0.5);
  close(recipes[2].lineCost, 2 * products[0].unitCost); // two of a product
  // A material with no order has no cost, which also leaves the product line using it incomplete.
  const noCost = inventoryFigures(tables(Object.assign({}, FILES, { transactions: FILES.transactions.replace(/.*Material,M2.*\r\n/, '') })), TREE).recipes;
  assert.equal(noCost[1].lineCost, null);
  assert.equal(noCost[2].incomplete, true);
});

test('figures: potential and available to produce', () => {
  // RLC001 needs 1 M1 and 2 M2; 10 M1 and 10 M2 are in stock, so 5 could be made.
  const files = Object.assign({}, FILES, {
    products: 'Date Added,Cat ID,Tentacle,Name,Sale Price,Notes\r\n2026-08-14,RLC001,LABEL,Sandburgers,10,\r\n2026-08-14,RLC002,LABEL,Meal deal,,\r\n',
  });
  const { products } = inventoryFigures(tables(files), TREE, new Date(2026, 10, 30));
  const burger = products.find((p) => p.id === 'RLC001');
  assert.equal(burger.stock, 4);
  assert.equal(burger.available, 5);
  assert.equal(burger.potential, 40);
  // RLC002 needs 2 RLC001 (4 in stock), and has no price.
  assert.equal(products[1].available, 2);
  assert.equal(products[1].potential, null);
  const noRecipe = inventoryFigures(tables(Object.assign({}, files, { recipes: 'Date Added,Recipe ID,Cat ID,Mat Type,Mat ID,Quantity\r\n' })), TREE);
  assert.equal(noRecipe.products[0].available, null);
});

test("figures: the projection repeats last year's months, plus 10% of the recent average profit", () => {
  // From July 2027, the six months after are August 2027 to January 2028, and the six whole
  // months before, January to June 2027, have no lines: no profit to add.
  const { history } = inventoryFigures(tables(), TREE, new Date(2027, 6, 31));
  const months = history.projection.months;
  assert.deepEqual(months.map((m) => m.month), ['2027-08', '2027-09', '2027-10', '2027-11', '2027-12', '2028-01']);
  assert.equal(history.projection.averageProfit, 0);
  // August 2026's Approved lines as they were: £138.86 in and £16.54 out. Pending lines don't count.
  assert.deepEqual(months[0].lastYear, { month: '2026-08', in: 138.86, out: 16.54 });
  assert.deepEqual([months[0].in, months[0].out], [138.86, 16.54]);
  nearPenny(months[0].value, 122.32 + (138.86 - 16.54));
  // Nothing last September onwards, so the line carries on flat.
  assert.deepEqual([months[1].in, months[1].out], [0, 0]);
  nearPenny(months[5].value, months[0].value);

  // From mid-September 2026, March to August 2026 averaged £122.32 / 6 profit a month, and 10%
  // of that is added as money in every projected month (October to March: none last year).
  const recent = inventoryFigures(tables(), TREE, new Date(2026, 8, 15)).history.projection;
  nearPenny(recent.averageProfit, 122.32 / 6);
  nearPenny(recent.months[0].growth, 12.232 / 6);
  assert.deepEqual([recent.months[0].in, recent.months[0].out], [2.04, 0]);
  nearPenny(recent.months[5].value, 122.32 + (12.232 / 6) * 6);
  // Each tentacle from its own months: LABEL made a loss (£4.54 in, £16.54 out), so 10% of its
  // average loss goes out each month; MUSART's profit comes in.
  const [label, musart] = recent.tentacles;
  assert.deepEqual([label.months[0].in, label.months[0].out], [0, 0.2]);
  nearPenny(label.months[5].value, -12 - 0.2 * 6);
  assert.deepEqual([musart.id, musart.months[0].in], ['MUSART', 2.24]);
  // No dated lines and no repeating payments, no projection.
  const empty = Object.assign({}, FILES, { transactions: 'Date Added,Transaction ID,Tentacle,Amount,Type,Item,Quantity,Status,Notes\r\n' });
  assert.equal(inventoryFigures(tables(empty), TREE).history.projection, null);
});

test('repeating payments: rules, estimates within a week, lapsing, and the projection', () => {
  const files = Object.assign({}, FILES, {
    transactions:
      FILES.transactions +
      '2026-10-03,TRA0007,LABEL,-50.00,Monthly,,,Approved,Studio rent\r\n' +
      '2026-11-03,TRA0008,LABEL,-50.00,Monthly,,,Approved,Studio rent\r\n' +
      '2025-12-06,TRA0009,MUSART,120.00,Annual,,,Approved,Fan club\r\n' +
      '2026-09-01,TRA0010,LABEL,-9.99,Monthly,,,Approved,Old hosting\r\n' +
      '2026-10-20,TRA0011,LABEL,-15.00,Monthly,,,Approved,Cancelled thing\r\n' +
      '2026-10-25,TRA0012,LABEL,-15.00,,,,Approved,Cancelled thing\r\n',
  });
  // Rent is due 2026-12-03 and the fan club 2026-12-06, both within a week of 2026-12-01. Hosting
  // lapsed 6 weeks after 2026-09-01, and the cancelled thing's latest line isn't Monthly.
  const estimates = recurringEstimates(tables(files), '2026-12-01');
  assert.deepEqual(estimates.map((e) => [e.from, e.due, e.values.Amount, e.values.Notes]), [
    ['TRA0008', '2026-12-03', '-50.00', 'Studio rent'],
    ['TRA0009', '2026-12-06', '120.00', 'Fan club'],
  ]);
  assert.deepEqual(recurringEstimates(tables(files), '2026-11-20').map((e) => e.from), []);
  // Overdue but within 6 weeks of the last rent: still estimated; after that it's gone.
  assert.equal(recurringEstimates(tables(files), '2026-12-14')[0].overdue, true);
  assert.deepEqual(recurringEstimates(tables(files), '2026-12-16').map((e) => e.from), ['TRA0009']);
  // The projection adds rent every month and the fan club once a year (not in these six months).
  const { history } = inventoryFigures(tables(files), TREE, new Date(2026, 11, 1));
  assert.deepEqual(history.projection.months.map((m) => m.recurringOut), [50, 50, 50, 50, 50, 50]);
  assert.deepEqual(history.projection.months.map((m) => m.recurringIn), [0, 0, 0, 0, 0, 0]);
  // June to November 2026 made a loss on average (£122.32 in August, less £139.99 of payments),
  // so 10% of it goes out each month on top of the rent.
  nearPenny(history.projection.averageProfit, (122.32 - 139.99) / 6);
  assert.equal(history.projection.months[0].out, 50.29);
  assert.equal(history.projection.months[0].month, '2027-01');
  // A Monthly line needs Notes to name it, and has no Item or Quantity.
  const body = (values) => ({ action: 'add', values: Object.assign({ 'Date Added': '2026-12-01', Tentacle: 'LABEL', Amount: '-5', Type: 'Monthly', Status: 'Approved' }, values) });
  assert.match(edit('transactions', body({})).error, /Notes/);
  assert.match(edit('transactions', body({ Notes: 'Hosting', Item: 'M1', Quantity: '1' })).error, /no Item or Quantity/);
  assert.ok(edit('transactions', body({ Notes: 'Hosting' })).text.includes('Monthly,,,Approved,Hosting'));
});

test('stock warnings: none while in stock or on order, low when some could be made, none otherwise', () => {
  assert.equal(stockWarning({ stock: 3, available: 0, onOrder: 0 }), '');
  assert.equal(stockWarning({ stock: 0, available: 0, onOrder: 5 }), '');
  assert.equal(stockWarning({ stock: 0, available: 2, onOrder: 0 }), 'low');
  assert.equal(stockWarning({ stock: -1, available: null, onOrder: 0 }), 'none');
  assert.equal(stockWarning({ stock: 0, onOrder: 0 }), 'none'); // a material
});

test("a month's report: day by day, against the month before, with products sold and money out by supplier", () => {
  const files = Object.assign({}, FILES, {
    suppliers: 'Date Added,Supplier ID,Type,Name,Links,Notes\r\n2026-07-20,S001,Material,Bob,,\r\n2026-07-20,S002,Service,Hosting Co,,\r\n',
    transactions:
      'Date Added,Transaction ID,Supplier ID,Tentacle,Amount,Type,Item,Quantity,Status,Notes\r\n' +
      '2026-07-10,TRA0001,,LABEL,50.00,,,,Approved,July gig\r\n' +
      '2026-08-14,TRA0002,,LABEL,4.54,Product,RLC001,-1,Approved,Web order\r\n' +
      '2026-08-14,TRA0003,,LABEL,9.08,Product,RLC001,-2,Approved,Web order\r\n' +
      '2026-08-20,TRA0004,S002,LABEL,-12.00,,,,Approved,Hosting\r\n' +
      '2026-08-21,TRA0005,S001,LABEL,-10.00,Material,M1,10,Approved,Buns\r\n' +
      '2026-08-23,TRA0008,S002,LABEL,-5.00,,,,Approved,Domain\r\n' +
      '2026-08-24,TRA0009,,LABEL,-3.00,,,,Approved,Stamps\r\n' +
      '2026-08-22,TRA0006,,MUSART,30.00,,,,Pending,Waiting\r\n' +
      '2026-09-03,TRA0007,S002,LABEL,-12.00,,,,Approved,Hosting\r\n',
  });
  assert.deepEqual(reportMonths(new Date(2026, 8, 15)), ['2026-09', '2026-08', '2026-07', '2026-06', '2026-05', '2026-04', '2026-03']);
  const r = monthlyReport(tables(files), TREE, '2026-08', new Date(2026, 8, 15));
  assert.deepEqual([r.totals.in, r.totals.out, r.totals.health, r.totals.pendingIn], [13.62, 30, -16.38, 30]);
  assert.deepEqual([r.previous.month, r.previous.in, r.previous.out], ['2026-07', 50, 0]);
  // Every day of a whole month, the health carried on from July's £50.
  assert.equal(r.days.length, 31);
  assert.equal(r.overall.start, 50);
  assert.equal(r.overall.values[13], 63.62); // 14 August
  assert.equal(r.overall.values[30], 33.62);
  assert.deepEqual(r.products, [{ id: 'RLC001', name: 'Sandburgers', tentacle: 'LABEL', quantity: 3, income: 13.62 }]);
  // Every line of money out, added up by supplier, largest first, with no supplier as Other.
  assert.deepEqual(r.expenses, [
    { supplier: 'S002', supplierName: 'Hosting Co', out: 17 },
    { supplier: 'S001', supplierName: 'Bob', out: 10 },
    { supplier: '', supplierName: 'Other', out: 3 },
  ]);
  assert.equal(r.expenseTotal, 30);
  assert.deepEqual(r.tentacles.map((t) => [t.id, t.in, t.out]), [['LABEL', 13.62, 30], ['MUSART', 0, 0]]);
  assert.equal(r.projection, null); // a whole month has nothing left to project
  // This month runs to today, then a projection carries on to its end.
  const now = monthlyReport(tables(files), TREE, '2026-09', new Date(2026, 8, 15));
  assert.equal(now.days.length, 15);
  assert.equal(now.projection.days.length, 15);
  assert.equal(now.projection.days[14].date, '2026-09-30');
});

// RLC001 is a product and a release; RLC002 is only a product; CAT9 is only a release.
const RELEASES = [{ id: 'RLC001', title: 'Sandburgers' }, { id: 'CAT8', title: 'Quiet' }, { id: 'CAT9', title: 'Loud' }];
const SALES =
  'Date Added,Transaction ID,Supplier ID,Tentacle,Release,Amount,Type,Item,Quantity,Status,Notes\r\n' +
  '2026-08-01,TRA0001,,LABEL,,10.00,Product,RLC001,-2,Approved,No Release so its Item counts\r\n' +
  '2026-08-02,TRA0002,,LABEL,CAT9,30.00,Product,RLC002,-1,Approved,Merch for a release\r\n' +
  '2026-08-03,TRA0003,,LABEL,CAT9,0.00,Product,RLC002,-1,Approved,Promo copy\r\n' +
  '2026-08-04,TRA0004,,LABEL,CAT9,5.00,Product,RLC002,3,Approved,Stock came in\r\n' +
  '2026-08-05,TRA0005,,LABEL,RLC001,4.50,Digital,,,Approved,Downloads\r\n' +
  '2026-08-06,TRA0006,,LABEL,RLC001,-1.00,Digital,,,Approved,Refund\r\n' +
  '2026-08-07,TRA0007,,LABEL,,99.00,Digital,,,Approved,No release\r\n' +
  '2026-08-08,TRA0008,,LABEL,RLC001,99.00,Digital,,,Pending,Not paid yet\r\n' +
  '2026-08-09,TRA0009,,LABEL,CAT8,99.00,,,,Approved,Not a sale\r\n';
const withReleases = (files) => Object.assign(tables(files), { releases: RELEASES });

test('top releases: paid sales only, physical when stock goes out, digital with a release', () => {
  const top = topReleases(withReleases(Object.assign({}, FILES, { transactions: SALES })));
  assert.deepEqual(top, [
    { id: 'CAT9', title: 'Loud', digital: { sales: 0, income: 0 }, physical: { sold: 1, income: 30 }, total: 30 },
    { id: 'RLC001', title: 'Sandburgers', digital: { sales: 1, income: 4.5 }, physical: { sold: 2, income: 10 }, total: 14.5 },
  ]);
  assert.equal(topReleases(withReleases(Object.assign({}, FILES, { transactions: SALES })), 1).length, 1);
});

test('a Digital line has no item or quantity, and a Release must be in a catalog', () => {
  const all = withReleases(Object.assign({}, FILES, { transactions: SALES }));
  const add = (values) => editInventoryCsv(SALES, 'transactions', { action: 'add', values: Object.assign({ Tentacle: 'LABEL', Amount: '3', Type: 'digital' }, values) }, all, TENTACLES);
  assert.ok(add({ Release: 'cat9' }).text.includes('LABEL,CAT9,3.00,Digital,,,Approved,'));
  assert.ok(add({}).text);
  assert.match(add({ Item: 'RLC001', Quantity: '-1' }).error, /no Item or Quantity/);
  assert.match(add({ Release: 'NOPE' }).error, /NOPE isn't in a catalog/);
  // A release since taken out of its catalog doesn't stop the rest of the line being edited.
  const gone = Object.assign({}, all, { releases: [] });
  const update = (column, to) => editInventoryCsv(SALES, 'transactions', { action: 'update', index: 4, id: 'TRA0005', column, to }, gone, TENTACLES);
  assert.ok(update('Notes', 'Changed').text.includes('RLC001,4.50,Digital,,,Approved,Changed'));
  assert.match(update('Release', 'CAT9').error, /isn't in a catalog/);
  assert.ok(rowProblems(gone, TENTACLES).transactions.some((p) => /TRA0005.*RLC001 isn't in a catalog/.test(p)));
});

// ---------- director accounts and revenue shares ----------

const HEAD = 'Date Added,Transaction ID,Supplier ID,Tentacle,Release,Amount,Type,Item,Quantity,Status,Notes\r\n';
const OWING = Object.assign({}, FILES, {
  directors: 'Date Added,Director ID,Name,Notes\r\n2026-01-01,D001,Quacken,\r\n2026-01-01,D002,Squid,\r\n',
  revshares:
    'Date Added,Expiry Date,Catalog ID,RevSplit ID,Physical Share,Digital Share,Recipient,Notes\r\n' +
    '2026-08-01,,CAT9,RS001,50%,60%,Band,\r\n' +
    '2026-08-01,2026-08-31,RLC001,RS002,25%,0%,Other band,\r\n',
  transactions:
    HEAD +
    // A £10 CD with £2 postage and £0.50 fees.
    '2026-08-02,TRA0001,,LABEL,CAT9,10.00,Product,RLC002,-1,Approved,CD\r\n' +
    '2026-08-02,TRA0001,,LABEL,,-2.00,,,,Approved,Postage\r\n' +
    '2026-08-02,TRA0001,,LABEL,,-0.50,,,,Approved,Fees\r\n' +
    // Two releases in one order: the £1 fee is split £0.75 / £0.25.
    '2026-08-03,TRA0002,,LABEL,CAT9,6.00,Digital,,,Approved,\r\n' +
    '2026-08-03,TRA0002,,LABEL,RLC001,2.00,Digital,,,Approved,\r\n' +
    '2026-08-03,TRA0002,,LABEL,,-1.00,,,,Approved,Fees\r\n' +
    // Before RS001 started, after RS002 ended, and not yet paid: none count.
    '2026-07-01,TRA0003,,LABEL,CAT9,50.00,Product,RLC002,-1,Approved,Too early\r\n' +
    '2026-09-01,TRA0004,,LABEL,RLC001,40.00,Product,RLC001,-4,Approved,Too late\r\n' +
    '2026-08-05,TRA0005,,LABEL,CAT9,90.00,Product,RLC002,-1,Pending,Not paid\r\n' +
    // Payments.
    '2026-08-10,TRA0006,,LABEL,,-4.00,RevSplit-RS001,,,Approved,Band paid\r\n' +
    '2026-08-11,TRA0007,,LABEL,,500.00,Director-D001,,,Approved,Loan\r\n' +
    '2026-08-12,TRA0008,,LABEL,,-200.00,Director-D001,,,Approved,Part repaid\r\n' +
    '2026-08-12,TRA0009,,LABEL,,-30.00,Director-D002,,,Approved,Expenses advance\r\n',
});

test('revenue shares: sales less their part of the order costs, times the share', () => {
  const [band, other] = revenueShares(withReleases(OWING));
  // £3.75 from the CD (50% of £7.50) and £3.15 from the download (60% of £5.25).
  assert.deepEqual(band, { id: 'RS001', release: 'CAT9', recipient: 'Band', earned: 6.9, paid: 4, owed: 2.9 });
  // Only the physical share counts, and the late sale is past its Expiry Date.
  assert.deepEqual(other, { id: 'RS002', release: 'RLC001', recipient: 'Other band', earned: 0, paid: 0, owed: 0 });
  const later = Object.assign({}, OWING, { revshares: OWING.revshares.replace('2026-08-31,RLC001,RS002,25%,0%', '2026-09-30,RLC001,RS002,25%,0%') });
  assert.equal(revenueShares(withReleases(later))[1].earned, 10);
});

test('director accounts and money owed count towards pending', () => {
  const all = withReleases(OWING);
  assert.deepEqual(directorAccounts(all), [
    { id: 'D001', name: 'Quacken', deposited: 500, withdrawn: 200, owed: 300 },
    { id: 'D002', name: 'Squid', deposited: 0, withdrawn: 30, owed: -30 },
  ]);
  const { totals } = inventoryFigures(all, TREE, new Date(2026, 8, 15));
  assert.deepEqual(totals.owed, { directorsIn: 30, directorsOut: 300, sharesIn: 0, sharesOut: 2.9 });
  assert.equal(totals.pendingIn, pennyOf(90 + 30));
  assert.equal(totals.pendingOut, pennyOf(300 + 2.9));
  const top = topReleases(all);
  assert.deepEqual(top.find((r) => r.id === 'CAT9').shares, { paid: 4, owed: 2.9 });
});
const pennyOf = (n) => Math.round(n * 100) / 100;

test('Director- and RevSplit- types name a real row and take no item', () => {
  const all = withReleases(OWING);
  const add = (values) => editInventoryCsv(OWING.transactions, 'transactions', { action: 'add', values: Object.assign({ Tentacle: 'LABEL', Amount: '-5' }, values) }, all, TENTACLES);
  assert.ok(add({ Type: 'director-d001' }).text.includes(',-5.00,Director-D001,,,Approved,'));
  assert.ok(add({ Type: 'REVSPLIT-rs002' }).text.includes(',-5.00,RevSplit-RS002,,,Approved,'));
  assert.match(add({ Type: 'Director-D009' }).error, /D009 isn't in Director accounts/);
  assert.match(add({ Type: 'Director-D001', Item: 'RLC001', Quantity: '1' }).error, /no Item or Quantity/);
  // A director or share that's been paid can't be deleted.
  const del = (name, index, id) => editInventoryCsv(OWING[name], name, { action: 'delete', index, id }, all, TENTACLES);
  assert.ok(del('directors', 0, 'D001').error);
  assert.ok(del('revshares', 0, 'RS001').error);
});

test('shares are percentages from 0 to 100, and expiry comes after the start', () => {
  const all = withReleases(OWING);
  const add = (values) => editInventoryCsv(OWING.revshares, 'revshares', { action: 'add', values: Object.assign({ 'Date Added': '2026-09-01', 'Catalog ID': 'cat9', Recipient: 'X' }, values) }, all, TENTACLES);
  assert.ok(add({ 'Physical Share': '50', 'Digital Share': '12.5%' }).text.endsWith('2026-09-01,,CAT9,RS003,50%,12.5%,X,\r\n'));
  assert.match(add({ 'Physical Share': '150%' }).error, /0% to 100%/);
  assert.match(add({ 'Expiry Date': '2026-08-01' }).error, /Expiry Date/);
  assert.match(add({ 'Catalog ID': 'NOPE' }).error, /isn't in a catalog/);
});

test("a director's transactions: every line of each, newest first", () => {
  const files = Object.assign({}, OWING, {
    transactions: OWING.transactions + '2026-08-12,TRA0008,,LABEL,,-0.35,,,,Approved,Bank fee\r\n' + '2026-08-20,TRA0010,,LABEL,,-10.00,Director-D001,,,Pending,Not yet\r\n',
  });
  const found = directorTransactions(withReleases(files), 'd001');
  assert.deepEqual(found.map((t) => t.id), ['TRA0010', 'TRA0008', 'TRA0007']);
  assert.deepEqual(found[1].lines.map((l) => [l.Notes, l.own]), [['Part repaid', true], ['Bank fee', false]]);
  assert.deepEqual(directorTransactions(withReleases(files), 'D009'), []);
});
