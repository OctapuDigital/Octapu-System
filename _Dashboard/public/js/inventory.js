// One Inventory CSV as a table, like a catalog: double-click a cell to edit it, the minus button
// deletes a row and the plus button above opens a blank row to type into. Return saves it and
// opens another; Esc stops. Grouped tables (Recipes, Transactions) also have an Add a line
// button on each group's first line, for another line with the same ID. Rows are sorted
// (newest first by default), searched and filtered from the whole file, 50 IDs to a page.
(function () {
  'use strict';
  const { markdown: md, escapeHtml, status, component, element, getJson, postJson, loadError, clearSelection, inlineEditor, displayDate, setDateFormat, showFormError, UNREACHABLE, rules, dateField } = window.PMS;

  const contentEl = document.getElementById('content');
  const titleEl = document.getElementById('page-title');
  const tableName = new URLSearchParams(location.search).get('table') || '';

  let data = null;
  let open = false; // an editor is showing, so the table mustn't redraw underneath it

  const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const ITEM_TABLES = { material: 'materials', product: 'products' };
  const INKS = rules.INVENTORY_INKS;
  // A supplier, product, material, director or revenue share links to its row on its own page;
  // anything else, or a row on this page, isn't a link.
  const LINKED_TABLES = ['suppliers', 'products', 'materials', 'directors', 'revshares'];
  const rowHref = (table, id) => (LINKED_TABLES.includes(table) && table !== tableName ? 'inventory.html?table=' + table + '&id=' + encodeURIComponent(id) : '');
  const isStoredDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
  const readNumber = (value) => {
    const text = String(value).trim().replace(/^([-−]?)\s*£/, '$1').replace(/,/g, '').replace(/^−/, '-');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : null;
  };

  // The table's own column for a heading, or a plain text column for one added by hand.
  const columnOf = (heading) => data.schema.find((c) => same(c.name, heading)) || { name: heading, kind: 'text' };
  const idColumn = () => data.schema.find((c) => c.kind === 'id').name;
  const at = (heading) => data.columns.findIndex((h) => same(h, heading));
  const valueIn = (row, heading) => (at(heading) === -1 ? '' : row[at(heading)]);

  // ---------- showing values ----------

  // The name beside an ID from another table, from its dropdown's label ("M1 · Sand Buns").
  function nameOf(list, id) {
    const found = (list || []).find((o) => same(o.value, id));
    return found ? found.label.replace(/^[^·]*·\s*/, '') : '';
  }
  const listFor = (column, row) => {
    if (column.kind === 'tentacle') return data.choices.tentacles;
    if (column.kind === 'ref') return data.choices[column.table];
    if (column.kind === 'release') return data.choices.releases;
    if (column.kind === 'item') return data.choices[ITEM_TABLES[String(row[column.by] || '').toLowerCase()]] || [];
    return null;
  };
  // A row as an object by column name, for the choices that depend on another column.
  const asObject = (row) => Object.fromEntries(data.columns.map((h, i) => [columnOf(h).name, row[i]]));

  // ---------- sorting, filters, search and pages ----------

  // Which headings sort and which have a search box, and whether the page has the Transactions
  // toggles. Everything is worked out here from the whole file, so a search finds rows on any page.
  const VIEW = {
    suppliers: { sorts: ['Date Added', 'Supplier ID'], search: ['Name'] },
    materials: { sorts: ['Date Added', 'Supplier'], search: ['Name', 'Supplier'] },
    products: { sorts: ['Date Added'], search: ['Name'] },
    recipes: { sorts: ['Date Added'], collapse: true },
    transactions: { sorts: ['Date Added'], toggles: true, collapse: true },
    directors: { sorts: ['Date Added', 'Director ID'], search: ['Name'] },
    revshares: { sorts: ['Date Added', 'RevSplit ID', 'Catalog ID'], search: ['Recipient'] },
  };
  const PAGE_SIZE = 50;
  // The Transactions toggles, in their groups. Each kind says whether a line is one of them.
  const TOGGLES = [
    [
      ['credits', 'Credits', (r) => (readNumber(r.Amount) || 0) > 0],
      ['debits', 'Debits', (r) => (readNumber(r.Amount) || 0) < 0],
    ],
    [
      ['materials', 'Materials', (r) => same(r.Type, 'material')],
      ['products', 'Products', (r) => same(r.Type, 'product')],
      ['digital', 'Digital', (r) => same(r.Type, 'digital')],
      ['recurring', 'Recurring', (r) => same(r.Type, 'monthly') || same(r.Type, 'annual')],
      ['directors', 'Directors', (r) => (linkedType(r.Type) || {}).table === 'directors'],
      ['revshares', 'Rev shares', (r) => (linkedType(r.Type) || {}).table === 'revshares'],
      ['other', 'Other', (r) => !String(r.Type || '').trim()],
    ],
    [
      ['approved', 'Approved', (r) => same(r.Status || 'Approved', 'approved')],
      ['pending', 'Pending', (r) => same(r.Status, 'pending')],
    ],
  ];
  const view = VIEW[tableName] || { sorts: ['Date Added'] };
  const DEFAULT_SORT = { column: 'Date Added', dir: 'desc' };
  const STORE_KEY = 'pms.inventory.view.' + (window.PMS_ENTITY || '') + '.' + tableName;
  // The sort and the toggles switched off are remembered in this browser; searches and the page aren't.
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  })();
  let sort = saved.sort && view.sorts.includes(saved.sort.column) && ['asc', 'desc'].includes(saved.sort.dir) ? saved.sort : DEFAULT_SORT;
  const off = new Set(Array.isArray(saved.off) ? saved.off.filter((k) => TOGGLES.flat().some(([key]) => key === k)) : []);
  const search = {};
  let page = 1;
  const remember = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ sort, off: [...off] }));
    } catch {
      // Not remembered, but the page still changes.
    }
  };

  // A line stays when it matches every search box and, on Transactions, isn't a kind turned off.
  // In each toggle group a line is kept by any kind still on that it belongs to, so a zero
  // amount (neither credit nor debit) only answers to the other groups.
  function keeps(row) {
    const record = asObject(row);
    const searched = Object.entries(search).every(([heading, text]) => {
      const wanted = text.trim().toLowerCase();
      if (!wanted) return true;
      const column = columnOf(heading);
      const value = record[column.name] || '';
      const name = listFor(column, record) ? nameOf(listFor(column, record), value) : '';
      return (value + ' ' + name).toLowerCase().includes(wanted);
    });
    if (!searched || !view.toggles) return searched;
    return TOGGLES.every((group) => {
      const kinds = group.filter(([, , is]) => is(record));
      return !kinds.length || kinds.some(([key]) => !off.has(key));
    });
  }

  // The value a heading sorts by: a date as stored, or a reference's name rather than its ID.
  function sortValue(row, heading) {
    const column = columnOf(heading);
    const value = valueIn(row, heading);
    if (column.kind === 'date') return isStoredDate(value) ? value : '';
    const list = listFor(column, asObject(row));
    return (list && nameOf(list, value)) || value;
  }

  // The groups on the current page, worked out afresh from the whole file.
  function currentView() {
    const rows = data.rows.map((row, index) => ({
      index,
      id: valueIn(row, idColumn()),
      date: isStoredDate(valueIn(row, 'Date Added')) ? valueIn(row, 'Date Added') : '',
      key: sortValue(row, sort.column),
    }));
    const result = rules.inventoryView(rows, {
      grouped: data.grouped,
      keep: (r) => keeps(data.rows[r.index]),
      dir: sort.dir,
      oldestTies: sort.column === 'Date Added' && sort.dir === 'asc',
      page,
      pageSize: PAGE_SIZE,
    });
    page = result.page;
    return result;
  }

  // Each drawn row's file index, and whether it's the first drawn line of its group: only the
  // first shows the group's ID, date, tentacle and a recipe's product, and has Add a line.
  // A transaction's total row shows them `always`.
  let firstLines = new Set();

  function cellHtml(heading, value, row, index, always = false) {
    const column = columnOf(heading);
    if (!value) return '';
    if ((['id', 'date', 'tentacle'].includes(column.kind) || column.shared) && data.grouped && !always && !firstLines.has(index)) return '';
    if (column.kind === 'id' && data.ledgers) return component('inventory-total-id', { id: value, expanded: opened.has(value.trim().toLowerCase()), ink: INKS[tableName] });
    if (column.kind === 'id') return component('inventory-id', { id: value, ink: INKS[tableName] });
    if (column.kind === 'date') return isStoredDate(value) ? md.inline(displayDate(value)) : md.inline(value);
    if (column.kind === 'links')
      return value
        .split(',')
        .map((link) => link.trim())
        .filter(Boolean)
        .map((link) => (/^https?:\/\/\S+$/i.test(link) ? component('inventory-link', { href: link, label: link.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') }) : md.inline(link)))
        .join('<br>');
    // A tentacle's ID says enough in a narrow table, so its name is only on hover. Known
    // tentacles, products and materials link to their page or row.
    const record = asObject(row);
    const name = nameOf(listFor(column, record), value);
    if (column.kind === 'tentacle') return component('inventory-ref', { id: value, title: name, ink: INKS.tentacle, href: name ? 'tentacle.html?id=' + encodeURIComponent(value) : '' });
    if (column.kind === 'release') {
      const release = data.choices.releases.find((r) => same(r.value, value));
      const linked = release && (window.PMS_FEATURES || {}).catalogs !== false;
      return component('inventory-ref', { id: value, title: name, ink: INKS.releases, href: linked ? rules.releaseHref(release.file, release.value) : '' });
    }
    if (['ref', 'item'].includes(column.kind)) {
      const table = column.kind === 'ref' ? column.table : ITEM_TABLES[String(record[column.by] || '').toLowerCase()];
      return component('inventory-ref', { id: value, name, ink: INKS[table], href: name ? rowHref(table, value) : '' });
    }
    if (column.kind === 'money' || column.kind === 'price') {
      const n = readNumber(value);
      if (n === null) return md.inline(value);
      return column.kind === 'price' ? component('inventory-money', { text: rules.formatMoney(n) }) : moneyHtml(n);
    }
    if (column.kind === 'quantity' || column.kind === 'amount') {
      const n = readNumber(value);
      return n === null ? md.inline(value) : escapeHtml(rules.formatQuantity(n));
    }
    if (column.name === 'Status') return component('inventory-status', { state: value.toLowerCase(), text: value });
    // A Director-<ID> or RevSplit-<ID> Type links to that director's or share's row.
    const linked = column.linked && linkedType(value);
    if (linked) {
      const known = (data.choices[linked.table] || []).find((o) => same(o.value, linked.id));
      return component('inventory-ref', { id: value, title: known ? known.label : '', ink: INKS[linked.table], href: known ? rowHref(linked.table, known.value) : '' });
    }
    return md.inline(value);
  }
  // "Director-D001" → { table: 'directors', id: 'D001' }, as inventory.js linkedType on the server.
  const LINKED_TYPES = { director: 'directors', revsplit: 'revshares' };
  function linkedType(value) {
    const m = String(value || '').trim().match(/^(director|revsplit)-(.+)$/i);
    return m ? { table: LINKED_TYPES[m[1].toLowerCase()], id: m[2].trim() } : null;
  }

  // A transaction's Amount: money in in the complete colour, money out in the alert colour, and
  // nothing at all for £0, as a line with no money (such as stock moved) has nothing to show.
  const moneyHtml = (n) => (Math.abs(n) < 0.005 ? '' : component('inventory-money', { text: rules.formatMoney(n), out: n < 0, in: n > 0 }));
  // A transaction whose lines cancel out, such as money passed straight on, makes nothing, but
  // its total row shows the money that went through it, in the pending colour, so it doesn't
  // read as income. Blank when no line has any money.
  function evenHtml(amounts) {
    const through = Math.round(amounts.filter((n) => n > 0).reduce((a, b) => a + b, 0) * 100) / 100;
    if (!through) return '';
    return component('inventory-money', { text: rules.formatMoney(through), even: true, title: 'Breaks even: ' + rules.formatMoney(through) + ' in and out, so £0 overall' });
  }

  // A worked-out value. A profit is in the alert colour when the sale loses money, with its share
  // of the sale price in brackets, and like the cost per unit it's marked when something in the
  // recipe has no cost yet.
  // `warning` colours a stock figure: 'low' (caution) or 'none' (alert), from rules.js stockWarning,
  // and the server's `tone` a director's or share's money: 'caution' or 'pending'.
  function figureHtml(kind, value, incomplete, row, warning = '') {
    if (value === null || value === undefined) return component('inventory-figure', { text: '—', warning, title: WARNING_NOTES[warning] || '' });
    const text = kind === 'quantity' ? rules.formatQuantity(value) : rules.formatMoney(value, kind === 'unit');
    const unsure = incomplete && (kind === 'unit' || kind === 'profit');
    const price = kind === 'profit' && row ? readNumber(valueIn(row, 'Sale Price')) : null;
    return component('inventory-figure', {
      text: unsure ? text + '*' : text,
      margin: price ? '(' + Math.round((value / price) * 100) + '%)' : '',
      incomplete: unsure,
      loss: kind === 'profit' && value < 0,
      warning,
      title: unsure ? 'Something in its recipe has no cost yet, so this leaves it out.' : WARNING_NOTES[warning] || '',
    });
  }

  const WARNING_NOTES = { low: 'None in stock, but some could be made', none: 'None in stock, none to make and none on order' };
  // A row's worked-out value for a column key, such as its stock.
  const figureOf = (index, key) => {
    const at = data.computed.findIndex((c) => c.key === key);
    return at === -1 || !data.figures[index] ? null : data.figures[index].values[at];
  };
  // Stock, Available to produce and On order share their row's warning. Other figures may have
  // a tone from the server.
  const STOCK_KEYS = ['stock', 'available', 'onOrder'];
  const warningOf = (index, column) => {
    if (STOCK_KEYS.includes(column.key)) return rules.stockWarning({ stock: figureOf(index, 'stock'), available: figureOf(index, 'available'), onOrder: figureOf(index, 'onOrder') });
    const f = data.figures[index];
    return (f && f.tones && f.tones[data.computed.indexOf(column)]) || '';
  };

  // A row's cells in page order: the file's own, with each worked-out column in front of the
  // heading its `before` names (when the file has it), the rest after them.
  function inOrder(fileCells, figureCells) {
    const placed = (c) => c.before && at(c.before) !== -1;
    const cells = [];
    data.columns.forEach((heading, i) => {
      data.computed.forEach((c, n) => placed(c) && same(c.before, heading) && cells.push(figureCells[n]));
      cells.push(fileCells[i]);
    });
    data.computed.forEach((c, n) => !placed(c) && cells.push(figureCells[n]));
    return cells.join('');
  }

  // A heading: a sort button, a search box, or just its name.
  function headHtml(label) {
    const column = columnOf(label);
    const sorts = view.sorts.some((h) => same(h, label));
    const active = sorts && same(sort.column, label);
    const searchable = (view.search || []).some((h) => same(h, label));
    if (!sorts && !searchable) return component('label-head', { label });
    return component('inventory-head-control', {
      label,
      sorts,
      active,
      ariaSort: active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none',
      arrow: active ? (sort.dir === 'asc' ? '↑' : '↓') : '↕',
      sortTitle: column.kind === 'date' ? (active && sort.dir === 'desc' ? 'Sort oldest first' : 'Sort newest first') : active && sort.dir === 'asc' ? 'Sort Z to A' : 'Sort A to Z',
      searchable,
      value: search[column.name] || '',
    });
  }

  const pluralNoun = () => data.noun.replace(/ line$/, '') + 's';

  // Everything above and around the rows: drawn again only when the sort or toggles change, so a
  // search box keeps its focus while typing.
  function render() {
    const { columns, computed } = data;
    contentEl.innerHTML =
      component('catalog-heading', { title: data.title, count: '', action: 'data-add-record', label: 'Add a ' + data.noun }) +
      (data.missing ? component('inventory-note', { text: 'There is no ' + data.file + ' in _Inventory yet. Adding the first row makes it.' }) : '') +
      (view.toggles
        ? component('inventory-toggles', {
            groups: TOGGLES.map((group) =>
              component('inventory-toggle-group', {
                buttons: group.map(([key, label]) => component('inventory-toggle', { key, label, off: off.has(key) })).join(''),
              })
            ).join(''),
          })
        : '') +
      component('catalog-table', {
        head: inOrder(columns.map(headHtml), computed.map((c) => component('inventory-figure-head', { label: c.label }))),
        rows: '',
      }) +
      component('inventory-pager-slot');
    drawRows();
  }

  // ---------- collapsed transactions and recipes ----------

  // A transaction or recipe with several lines shows as one row with their totals until it's
  // opened, then as that total row with its lines under it. Opened ones are remembered until the
  // page is left.
  const opened = new Set();
  const groupKey = (index) => String(valueIn(data.rows[index], idColumn())).trim().toLowerCase();
  const groupNoun = () => data.noun.replace(/ line$/, '');

  // A worked-out column on a total row: its lines added up, or incomplete when any has none.
  function totalFigure(group, c, i) {
    const lines = group.map((r) => data.figures[r.index] || { values: [] });
    const values = lines.map((f) => f.values[i]);
    if (values.every((v) => v === null || v === undefined)) return figureHtml(c.kind, null);
    const sum = values.reduce((a, v) => a + (v || 0), 0);
    return figureHtml(c.kind, sum, values.some((v) => v === null || v === undefined) || lines.some((f) => f.incomplete));
  }

  // The total row's cells: the ID (with an open or closed arrow), date and tentacle of its first
  // line, and a recipe's product with how many items it has, which can all be edited there; a
  // transaction's total Amount and a summary of the rest; and the worked-out columns added up.
  function totalCells(group, expanded) {
    const { columns, rows } = data;
    const lines = group.map((r) => rows[r.index]);
    const records = lines.map(asObject);
    const first = lines[0];
    const amounts = records.map((r) => readNumber(r.Amount)).filter((n) => n !== null);
    const total = Math.round(amounts.reduce((a, b) => a + b, 0) * 100) / 100;
    const typed = records.map((r, i) => [r, i]).filter(([r]) => String(r.Type || '').trim());
    const statuses = [...new Set(records.map((r) => String(r.Status || 'Approved').trim().toLowerCase()))];
    const firstNote = records.map((r) => String(r.Notes || '').trim()).find(Boolean) || '';
    const more = lines.length - 1;
    const cells = columns
      .map((heading, i) => {
        const column = columnOf(heading);
        const editable = ['id', 'date', 'tentacle'].includes(column.kind) || column.shared;
        let content = '';
        if (column.kind === 'id') content = component('inventory-total-id', { id: first[i], expanded, ink: INKS[tableName] });
        else if (column.shared) content = cellHtml(heading, first[i], first, group[0].index, true) + component('inventory-total-count', { text: '(' + lines.length + ' items)' });
        else if (editable) content = cellHtml(heading, first[i], first, group[0].index, true);
        else if (column.name === 'Amount') content = Math.abs(total) < 0.005 ? evenHtml(amounts) : moneyHtml(total);
        else if (['Type', 'Item', 'Quantity'].includes(column.name)) {
          // Closed, a single typed line's item shows; expanded, each line shows its own.
          if (!expanded && typed.length === 1) content = cellHtml(heading, lines[typed[0][1]][i], lines[typed[0][1]], group[typed[0][1]].index);
          else if (!expanded && typed.length > 1 && column.name === 'Type') content = escapeHtml(new Set(typed.map(([r]) => r.Type.toLowerCase())).size === 1 ? typed[0][0].Type : 'Mixed');
        } else if (['ref', 'release'].includes(column.kind)) {
          // A transaction's supplier or release: the one its lines share, or Mixed when they differ.
          const named = [...new Set(records.map((r) => String(r[column.name] || '').trim()).filter(Boolean).map((v) => v.toUpperCase()))];
          const at = records.findIndex((r) => String(r[column.name] || '').trim());
          if (!expanded && named.length === 1) content = cellHtml(heading, lines[at][i], lines[at], group[at].index);
          else if (!expanded && named.length > 1) content = escapeHtml('Mixed');
        } else if (column.name === 'Status') {
          content = statuses.length === 1 ? cellHtml(heading, records[0].Status || 'Approved', first, group[0].index) : component('inventory-status', { state: 'pending', text: 'Part pending' });
        } else if (column.name === 'Notes') {
          content = expanded ? component('inventory-total-note', { text: 'Total of ' + lines.length + ' lines' }) : component('inventory-total-note', { note: firstNote ? md.inline(firstNote) : '', text: '(+ ' + more + ' more)' });
        }
        return component('label-cell', { key: editable ? String(i) : '', content });
      });
    return inOrder(cells, data.computed.map((c, i) => totalFigure(group, c, i)));
  }

  const lineRow = (index, className, first) =>
    component('label-row', {
      index,
      className,
      cells: inOrder(
        data.rows[index].map((value, i) => component('label-cell', { key: String(i), content: cellHtml(data.columns[i], value, data.rows[index], index) })),
        data.computed.map((c, i) => figureHtml(c.kind, data.figures[index] && data.figures[index].values[i], data.figures[index] && data.figures[index].incomplete, data.rows[index], warningOf(index, c)))
      ),
      // Every line can be deleted. Add a line is on a group's first line only.
      actions: component('inventory-actions', { addLine: data.grouped && first, id: valueIn(data.rows[index], idColumn()), noun: data.noun }),
    });

  // A repeating payment due within a week, or overdue, faded above the first page's rows with
  // Estimated as its status. Its plus adds it as an Approved transaction dated today.
  function estimateRows() {
    return (data.estimates || [])
      .map((estimate, n) => {
        const row = data.columns.map((h) => String(estimate.values[columnOf(h).name] || ''));
        return { estimate, n, row };
      })
      .filter(({ row }) => keeps(row))
      .map(({ estimate, n, row }) =>
        component('inventory-estimate-row', {
          title: (estimate.overdue ? 'Was expected on ' : 'Expected on ') + displayDate(estimate.due) + ', from ' + estimate.from,
          cells: inOrder(
            data.columns.map((heading, i) => {
              const column = columnOf(heading);
              if (column.kind === 'id') return component('label-cell', { content: '' });
              if (column.name === 'Status') return component('label-cell', { content: component('inventory-status', { state: 'estimated', text: 'Estimated' }) });
              return component('label-cell', { content: cellHtml(heading, row[i], row, -1, true) });
            }),
            data.computed.map(() => component('label-cell', { content: '' }))
          ),
          n,
          notes: estimate.values.Notes || '',
        })
      )
      .join('');
  }

  async function addEstimate(button) {
    const estimate = data.estimates[Number(button.dataset.addEstimate)];
    if (!estimate) return;
    button.disabled = true;
    const today = new Date();
    const values = Object.assign({}, estimate.values, {
      'Date Added': [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-'),
      'Transaction ID': '',
      Status: 'Approved',
    });
    try {
      const result = await post({ action: 'add', values });
      if (!result.ok) status.toast(result.error || 'Could not add that.');
      await load();
    } catch (_) {
      button.disabled = false;
      status.toast(UNREACHABLE);
    }
  }

  // The rows on the current page, the count beside the title and the pager.
  function drawRows() {
    const { columns, rows, computed } = data;
    const span = columns.length + computed.length + 1;
    const shown = currentView();
    // A single-line transaction or recipe shows its ID and date on its own line: a group of
    // several shows them on its total row instead.
    const collapses = (g) => view.collapse && g.length > 1;
    firstLines = new Set(shown.groups.filter((g) => !collapses(g)).map((g) => g[0].index));
    contentEl.querySelector('tbody').innerHTML = (shown.page === 1 ? estimateRows() : '') + (shown.groups.length
      ? shown.groups
          .map((group, n) => {
            const start = !data.grouped || n === 0 ? '' : 'is-group-start';
            if (data.ledgers) return ledgerRows(group[0].index, span);
            if (!collapses(group)) return group.map(({ index }, i) => lineRow(index, i ? 'is-group-line' : start, i === 0)).join('');
            const expanded = opened.has(groupKey(group[0].index));
            const id = valueIn(rows[group[0].index], idColumn());
            const total = component('label-row', {
              index: group[0].index,
              className: [start, 'inventory-total-row', expanded ? 'is-expanded' : ''].filter(Boolean).join(' '),
              cells: totalCells(group, expanded),
              actions: component('inventory-actions', { addLine: true, group: true, id, noun: groupNoun() }),
            });
            return total + (expanded ? group.map(({ index }) => lineRow(index, 'is-group-line inventory-total-line', false)).join('') : '');
          })
          .join('')
      : component('label-no-rows', { span, message: rows.length ? 'Nothing matches the search or filters.' : '' }));
    contentEl.querySelector('.ms-count').textContent = shown.shown === shown.total ? String(shown.total) : shown.shown + ' of ' + shown.total;
    contentEl.querySelector('[data-pager]').innerHTML = shown.pages > 1 ? pagerHtml(shown) : '';
  }

  // ---------- a director's transactions ----------

  // A director's row opens, like a transaction's total row, to list every transaction with a line
  // for them, each with all its lines (such as a repayment and its bank fee). Their own lines are
  // picked out, and each transaction links to it on Transactions.
  const LEDGER_COLUMNS = ['Date Added', 'Transaction ID', 'Tentacle', 'Amount', 'Type', 'Item', 'Quantity', 'Status', 'Notes'];
  function ledgerRows(index, span) {
    const key = groupKey(index);
    const expanded = opened.has(key);
    const row = lineRow(index, ['inventory-total-row', expanded ? 'is-expanded' : ''].filter(Boolean).join(' '), true);
    if (!expanded) return row;
    const transactions = data.ledgers[key] || [];
    const lines = transactions.flatMap((t) =>
      t.lines.map((line, i) =>
        component('inventory-ledger-line', {
          className: [i === 0 ? 'is-group-start' : 'is-group-line', line.own ? 'is-own' : ''].filter(Boolean).join(' '),
          cells: LEDGER_COLUMNS.map((h) => component('label-cell', { content: i && ['Date Added', 'Transaction ID'].includes(h) ? '' : ledgerCell(h, line) })).join(''),
        })
      )
    );
    return row + component('inventory-ledger', {
      span,
      head: LEDGER_COLUMNS.map((label) => component('label-head', { label })).join(''),
      rows: lines.join('') || component('label-no-rows', { span: LEDGER_COLUMNS.length, message: 'No transactions for this director yet.' }),
    });
  }
  function ledgerCell(heading, line) {
    const value = String(line[heading] || '');
    if (!value) return '';
    if (heading === 'Date Added') return isStoredDate(value) ? escapeHtml(displayDate(value)) : md.inline(value);
    if (heading === 'Transaction ID') return component('inventory-ref', { id: value, ink: INKS.transactions, href: 'inventory.html?table=transactions&id=' + encodeURIComponent(value) });
    if (heading === 'Tentacle') return component('inventory-ref', { id: value, ink: INKS.tentacle, href: 'tentacle.html?id=' + encodeURIComponent(value) });
    if (heading === 'Amount') return readNumber(value) === null ? md.inline(value) : moneyHtml(readNumber(value));
    if (heading === 'Quantity') return readNumber(value) === null ? md.inline(value) : escapeHtml(rules.formatQuantity(readNumber(value)));
    if (heading === 'Status') return component('inventory-status', { state: value.toLowerCase(), text: value });
    return md.inline(value);
  }

  // Previous and Next, the first and last pages, and the two either side of this one.
  function pagerHtml(shown) {
    const numbers = [...new Set([1, shown.page - 2, shown.page - 1, shown.page, shown.page + 1, shown.page + 2, shown.pages])].filter((n) => n >= 1 && n <= shown.pages).sort((a, b) => a - b);
    const links = numbers
      .map((n, i) => (i && n - numbers[i - 1] > 1 ? component('inventory-pager-gap') : '') + component('inventory-pager-page', { page: n, label: String(n), current: n === shown.page }))
      .join('');
    const last = Math.min(shown.first + PAGE_SIZE - 1, shown.shown);
    return component('inventory-pager', {
      range: shown.first + '–' + last + ' of ' + shown.shown + ' ' + pluralNoun(),
      previous: shown.page > 1 ? shown.page - 1 : '',
      next: shown.page < shown.pages ? shown.page + 1 : '',
      links,
    });
  }

  function load() {
    return getJson('api/inventory?table=' + encodeURIComponent(tableName))
      .then((result) => {
        data = result;
        setDateFormat(data.dateFormat);
        titleEl.textContent = data.title;
        document.title = data.title + ' · Octapu System';
        if (open) return;
        if (targetId && !targetShown) showTarget();
        else render();
      })
      .catch((err) => {
        titleEl.textContent = 'Inventory table not found';
        contentEl.innerHTML = loadError('this table', err);
      });
  }

  // A link from another Inventory page names a row by `id`: the first load opens the page it's
  // on, scrolls to it and outlines it.
  const targetId = new URLSearchParams(location.search).get('id');
  let targetShown = false;
  function showTarget() {
    targetShown = true;
    for (page = 1; ; page++) {
      const shown = currentView();
      if (shown.groups.some((g) => g.some((r) => same(r.id, targetId))) || page >= shown.pages) break;
    }
    render();
    const row = [...contentEl.querySelectorAll('tbody tr[data-index]')].find((tr) => same(valueIn(data.rows[Number(tr.dataset.index)], idColumn()), targetId));
    if (!row) return;
    row.classList.add('is-target');
    row.scrollIntoView({ block: 'center' });
  }

  const post = (fields) => postJson('api/inventory-row', Object.assign({ table: tableName }, fields));

  // ---------- fields ----------

  // A dropdown's choices for a column, given the rest of the row, or null for a text box. A
  // column that can be empty starts with a blank choice.
  function optionsFor(column, row) {
    // Transactions' Type also offers a Director-<ID> and RevSplit-<ID> for each director and share.
    const all = column.linked && data.choices.types ? data.choices.types : column.kind === 'choice' ? column.choices.map((c) => ({ value: c, label: c })) : listFor(column, row);
    if (!all) return null;
    // A column for one Type of supplier, such as Materials' Supplier, offers only those. One
    // chosen before that isn't of that Type stays selectable (fieldHtml), so it isn't lost.
    const list = column.only ? all.filter((o) => same(o.type, column.only)) : all;
    return (column.required ? [] : [{ value: '', label: '' }]).concat(list);
  }

  function fieldHtml(column, row) {
    const options = optionsFor(column, row);
    if (!options) {
      const placeholder = column.kind === 'date' ? data.dateFormat : column.kind === 'money' ? '£, - for money out' : column.kind === 'price' ? '£' : column.kind === 'links' ? 'Links, split by commas' : column.name;
      const input = component('inventory-input', { name: column.name, placeholder });
      return column.kind === 'date' ? dateField(input) : input;
    }
    // A value typed by hand that isn't a choice stays selectable, so editing doesn't lose it.
    const value = row[column.name] || '';
    const all = !value || options.some((o) => same(o.value, value)) ? options : options.concat({ value, label: value });
    return component('inventory-select', { name: column.name, options: all.map((o) => component('option', { value: o.value, label: o.label, selected: same(o.value, value) })).join('') });
  }

  // The text a field starts with: a date in DATEFORMAT, a choice as it's offered, anything else as stored.
  function startValue(column, value, row) {
    if (column.kind === 'date' && isStoredDate(value)) return displayDate(value);
    const options = optionsFor(column, row);
    const found = options && options.find((o) => same(o.value, value));
    return found ? found.value : value;
  }

  // A Type, its Item and a transaction's Quantity are edited together, as each depends on the others.
  function linkedColumns() {
    const item = data.schema.find((c) => c.kind === 'item');
    if (!item) return [];
    return [item.by, item.name].concat(tableName === 'transactions' ? ['Quantity'] : []).filter((h) => at(h) !== -1);
  }

  // Choosing a Type swaps its Item's choices, keeping the item if the new list has it. The list
  // is also drawn once straight away, from the Type the dropdown shows: a new recipe line's Mat
  // Type starts on Material without being chosen, so no change event comes.
  function followType(host, row) {
    const item = data.schema.find((c) => c.kind === 'item');
    const typeField = item && host.querySelector(`[data-field="${item.by}"]`);
    const itemField = item && host.querySelector(`[data-field="${item.name}"]`);
    if (!typeField || !itemField) return;
    // Only the options change, so a cell editor holding the field keeps working.
    const redraw = () => {
      const kept = itemField.value || row[item.name] || '';
      const values = Object.assign({}, row, { [item.by]: typeField.value, [item.name]: kept });
      const fresh = document.createElement('div');
      fresh.innerHTML = fieldHtml(item, values);
      itemField.innerHTML = fresh.firstElementChild.innerHTML;
      const match = optionsFor(item, values).find((o) => o.value.toLowerCase() === kept.toLowerCase());
      itemField.value = match ? match.value : '';
    };
    redraw();
    typeField.addEventListener('change', () => {
      redraw();
      itemField.focus();
    });
  }

  // ---------- editing a cell ----------

  function startEditing(cell) {
    const index = Number(cell.closest('tr').dataset.index);
    const row = data.rows[index];
    const heading = data.columns[Number(cell.dataset.cell)];
    const column = columnOf(heading);
    const record = asObject(row);
    const id = valueIn(row, idColumn());
    const linked = linkedColumns();
    const together = linked.includes(column.name) ? linked : [column.name];
    // The clicked column's field comes first, as the editor focuses it and listens to it.
    const order = [column.name, ...together.filter((h) => h !== column.name)];
    const field =
      order.length === 1
        ? fieldHtml(column, record)
        : component('inventory-linked', {
            fields: order.map((h) => component('inventory-linked-field', { label: h, field: fieldHtml(columnOf(h), record) })).join(''),
          });
    const starts = Object.fromEntries(order.map((h) => [h, startValue(columnOf(h), record[columnOf(h).name] || '', record)]));
    const valueOf = (h) => (cell.querySelector(`[data-field="${h}"]`) || { value: '' }).value;
    open = true;
    const first = inlineEditor({
      host: cell,
      field,
      value: starts[column.name],
      unchanged: () => order.every((h) => valueOf(h).trim() === String(starts[h]).trim()),
      send: () => post({ action: 'update', index, id, column: column.name, to: valueOf(column.name), more: Object.fromEntries(order.slice(1).map((h) => [h, valueOf(h)])) }),
      onSaved: () => {
        open = false;
        return load();
      },
      onCancel: () => {
        open = false;
        render();
      },
      submitsOn: () => true,
    });
    order.slice(1).forEach((h) => {
      const other = cell.querySelector(`[data-field="${h}"]`);
      other.value = starts[h];
      // Return and Esc work from any of the fields.
      other.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault();
          first.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, bubbles: true }));
        }
      });
    });
    followType(cell, record);
  }

  // ---------- adding rows ----------

  // A blank row at the bottom of the table, with the next ID and today's date filled in. Given
  // `group`, the index of a grouped row, it's another line of that row instead, placed after the
  // group's last line, with its ID fixed and its date, supplier, tentacle or product copied.
  function startAdding(group) {
    const { columns } = data;
    const idName = idColumn();
    const source = group === undefined ? null : asObject(data.rows[group]);
    // A new record starts where the date sort will put it once saved: at the top of the first
    // page when newest first, at the bottom of the last when oldest first. A search is cleared,
    // so the saved row shows.
    const byDate = sort.column === 'Date Added';
    if (!source) {
      const searched = Object.values(search).some((text) => text.trim());
      Object.keys(search).forEach((h) => delete search[h]);
      const want = !byDate ? page : sort.dir === 'desc' ? 1 : Infinity;
      if (searched || want !== page) {
        page = want;
        render();
      }
    }
    const body = contentEl.querySelector('tbody');
    body.querySelectorAll('td.empty').forEach((el) => el.closest('tr').remove()); // "No rows yet."
    const copied = source ? Object.fromEntries(['Date Added', 'Supplier ID', 'Tentacle', 'Cat ID'].map((h) => [h, source[h] || ''])) : {};
    const today = new Date();
    const todayText = displayDate([today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-'));
    const row = element('inventory-new-row', {
      cells: inOrder(
        columns.map((heading) => {
          const column = columnOf(heading);
          if (source && column.name === idName) return component('inventory-fixed-cell', { text: source[idName] });
          return component('inventory-new-cell', { field: fieldHtml(column, copied) });
        }),
        data.computed.map(() => component('inventory-new-cell', { field: '' }))
      ),
    });
    const hint = element('catalog-new-hint', { span: columns.length + data.computed.length + 1 });
    const lines = source ? Array.from(body.querySelectorAll('tr[data-index]')).filter((tr) => valueIn(data.rows[Number(tr.dataset.index)], idName) === source[idName]) : [];
    if (lines.length) lines[lines.length - 1].after(row, hint);
    else if (byDate && sort.dir === 'desc') body.prepend(row, hint);
    else body.append(row, hint);
    const fields = Array.from(row.querySelectorAll('[data-field]'));
    const fieldFor = (h) => fields.find((f) => f.dataset.field === h);
    // Starting values: the next ID, today, and anything copied from the group.
    if (!source && fieldFor(idName)) fieldFor(idName).value = data.next;
    if (fieldFor('Date Added')) fieldFor('Date Added').value = copied['Date Added'] ? displayDate(copied['Date Added']) : todayText;
    // A column with a usual value, such as Status, starts on it.
    data.schema.filter((c) => c.fallback && fieldFor(c.name)).forEach((c) => (fieldFor(c.name).value = c.fallback));
    Object.entries(copied).forEach(([h, v]) => {
      if (h !== 'Date Added' && fieldFor(h) && v) fieldFor(h).value = startValue(columnOf(h), v, copied);
    });
    followType(row, copied);
    open = true;
    let finished = false;
    const starting = new Map(fields.map((f) => [f, f.value]));

    const stop = () => {
      if (finished) return;
      finished = true;
      open = false;
      render();
    };
    // Nothing changed from what it was given.
    const blank = () => Array.from(row.querySelectorAll('[data-field]')).every((f) => f.value.trim() === String(starting.get(f) ?? '').trim());

    async function save() {
      if (blank()) return stop();
      const error = hint.querySelector('.form-error');
      error.hidden = true;
      const values = Object.fromEntries(Array.from(row.querySelectorAll('[data-field]')).map((f) => [f.dataset.field, f.value]));
      try {
        const result = source
          ? await post({ action: 'line', index: group, id: source[idName], values })
          : await post({ action: 'add', values });
        if (!result.ok) return showFormError(error, result.error || 'Could not save that.');
        finished = true;
        open = false;
        await load();
        if (source) {
          // The next line of the same group, which may have moved down a row.
          const again = data.rows.findIndex((r) => valueIn(r, idName) === source[idName]);
          if (again !== -1) startAdding(again);
        } else startAdding();
      } catch (_) {
        showFormError(error, UNREACHABLE);
      }
    }

    row.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') stop();
      else if (e.key === 'Enter') {
        e.preventDefault();
        save();
      }
    });
    // Leaving the row, by clicking elsewhere, removes it if nothing was typed.
    row.addEventListener('focusout', (e) => {
      if (!row.contains(e.relatedTarget) && blank()) stop();
    });
    const firstEmpty = fields.find((f) => f.dataset.field !== 'Date Added' && f.dataset.field !== idName && !f.value) || fields[0];
    firstEmpty.focus();
    row.scrollIntoView({ block: 'nearest' });
  }

  async function removeRow(index) {
    const row = data.rows[index];
    const id = valueIn(row, idColumn());
    const name = valueIn(row, 'Name') || valueIn(row, 'Notes');
    if (!(await status.confirmDelete(id + (name ? ' · ' + name : ''), 'Delete this ' + data.noun + '?'))) return;
    try {
      const result = await post({ action: 'delete', index, id });
      if (!result.ok) status.toast(result.error || 'Could not delete that.');
      await load();
    } catch (_) {
      status.toast(UNREACHABLE);
    }
  }

  // A whole transaction, from its total row, with every line it has in the file.
  async function removeGroup(index) {
    const id = valueIn(data.rows[index], idColumn());
    const lines = data.rows.filter((r) => same(valueIn(r, idColumn()), id)).length;
    if (!(await status.confirmDelete(id, 'Delete ' + id + ' and all ' + lines + ' of its lines?'))) return;
    try {
      const result = await post({ action: 'delete-group', index, id });
      if (!result.ok) status.toast(result.error || 'Could not delete that.');
      opened.delete(id.trim().toLowerCase());
      await load();
    } catch (_) {
      status.toast(UNREACHABLE);
    }
  }

  // A click on a total row opens or closes it, after a moment, so a double-click to edit its
  // date or tentacle doesn't also open it.
  let toggling = 0;
  function toggleTotal(tr) {
    const key = groupKey(Number(tr.dataset.index));
    if (opened.has(key)) opened.delete(key);
    else opened.add(key);
    drawRows();
  }

  contentEl.addEventListener('dblclick', (e) => {
    clearTimeout(toggling);
    const cell = e.target.closest('[data-cell]');
    if (open || !cell || e.target.closest('input, select, button, a')) return;
    clearSelection();
    startEditing(cell);
  });

  contentEl.addEventListener('click', (e) => {
    if (open) return;
    const sortBy = e.target.closest('[data-sort]');
    if (sortBy) {
      const column = sortBy.dataset.sort;
      // A new heading starts newest first or A to Z; the same heading again turns it round.
      sort = same(sort.column, column) ? { column: sort.column, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { column, dir: columnOf(column).kind === 'date' ? 'desc' : 'asc' };
      page = 1;
      remember();
      return render();
    }
    const toggle = e.target.closest('[data-toggle-kind]');
    if (toggle) {
      const key = toggle.dataset.toggleKind;
      if (off.has(key)) off.delete(key);
      else off.add(key);
      page = 1;
      remember();
      render();
      const again = contentEl.querySelector(`[data-toggle-kind="${key}"]`);
      if (again) again.focus();
      return;
    }
    const pageButton = e.target.closest('[data-page]');
    if (pageButton) {
      page = Number(pageButton.dataset.page);
      drawRows();
      contentEl.querySelector('.catalog-card').scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (e.target.closest('[data-add-record]')) return startAdding();
    const estimate = e.target.closest('[data-add-estimate]');
    if (estimate) return addEstimate(estimate);
    const line = e.target.closest('[data-add-line]');
    if (line) {
      // A closed transaction opens first, so the new line goes in under the others.
      const index = Number(line.closest('tr').dataset.index);
      if (line.closest('tr.inventory-total-row:not(.is-expanded)')) {
        opened.add(groupKey(index));
        drawRows();
      }
      return startAdding(index);
    }
    const removeAll = e.target.closest('[data-remove-group]');
    if (removeAll) return removeGroup(Number(removeAll.closest('tr').dataset.index));
    const remove = e.target.closest('[data-remove]');
    if (remove) return removeRow(Number(remove.closest('tr').dataset.index));
    const total = e.target.closest('tr.inventory-total-row');
    if (total && e.detail <= 1 && !e.target.closest('input, select, button, a')) {
      clearTimeout(toggling);
      toggling = setTimeout(() => !open && toggleTotal(total), 220);
    }
  });

  // A search box filters the whole file as it's typed in, back on the first page.
  contentEl.addEventListener('input', (e) => {
    const box = e.target.closest('[data-search]');
    if (!box || open) return;
    search[box.dataset.search] = box.value;
    page = 1;
    drawRows();
  });

  status.onChange(load);
  load();
})();
