// The Inventory Overview: money in and out, financial health over time, each tentacle's
// health, and each product's costs, stock and sales, all worked out from the Inventory CSVs.
(function () {
  'use strict';
  const { component, getJson, loadError, escapeHtml, markdown: md, rules, setDateFormat, displayDate } = window.PMS;
  const { H, PAD, TREND_COLOUR, r1, dayOf, tickMoney, barPath, niceScale, trendOf, colourOf: colourIn } = window.PMS.healthChart;

  const contentEl = document.getElementById('content');
  const { formatMoney, formatQuantity } = rules;
  const INKS = rules.INVENTORY_INKS;
  const tentacleHref = (id) => 'tentacle.html?id=' + encodeURIComponent(id);

  const money = (n, unit) => (n === null || n === undefined ? '—' : formatMoney(n, unit));
  const quantity = (n) => (n === null || n === undefined ? '—' : formatQuantity(n));
  // A stock figure in its warning colour (rules.js stockWarning), as on the Products page.
  const stockHtml = (n, warning) => component('inventory-stock', { text: quantity(n), warning });
  const pendingText = (n) => (n ? formatMoney(n) : '');

  // withPending is the health once everything pending is settled, shown in brackets after it.
  const total = (label, n, pending, kind, withPending) => component('fact', {
    label,
    value: component('inventory-total', {
      text: money(n),
      out: (kind === 'out' || kind === 'health') && n <= -0.005,
      health: kind === 'health' && n >= 0.005,
      pending: pendingText(pending),
      withPending: withPending === undefined ? '' : formatMoney(withPending),
    }),
  });

  const head = (columns) => columns.map(([label, number]) => component('inventory-head', { label, number })).join('');
  const cell = (content, number, title) => component('inventory-cell', { content, className: number ? 'is-number' : '', title });
  const table = (columns, rows, empty) =>
    component('inventory-table', {
      head: head(columns),
      rows: rows.length ? rows.join('') : component('label-no-rows', { span: columns.length, message: empty }),
    });

  // Health is in the complete colour while in credit and the alert colour once money out passes
  // money in. £0 (to the penny) is neither, so it stays the plain text colour.
  const healthHtml = (n) => component('inventory-money', { text: money(n), out: n <= -0.005, health: n >= 0.005 });

  function tentacleRows(tentacles) {
    return tentacles.map((t) =>
      component('inventory-row', {
        className: 'org-level-' + (t.level > 2 ? 'deep' : t.level),
        cells: [
          cell(component('inventory-tentacle-name', { name: t.name, level: t.level, unknown: t.unknown, href: t.unknown ? '' : tentacleHref(t.id) })),
          cell(escapeHtml(money(t.in)), true),
          cell(component('inventory-money', { text: money(t.out ? -t.out : 0), out: t.out > 0 }), true),
          cell(healthHtml(t.health), true),
          cell(escapeHtml(t.pendingIn ? money(t.pendingIn) : '—'), true),
          cell(escapeHtml(t.pendingOut ? money(-t.pendingOut) : '—'), true),
          cell(healthHtml(t.total), true, 'Health including every tentacle under this one'),
        ].join(''),
      })
    );
  }

  // Each product links to its row on the Products page, and its tentacle to the tentacle's page.
  function productRows(products, tentacles) {
    const known = (id) => tentacles.some((t) => !t.unknown && t.id === id);
    return products.map((p) =>
      component('inventory-row', {
        cells: [
          cell(component('inventory-ref', { id: p.id, ink: INKS.products, href: 'inventory.html?table=products&id=' + encodeURIComponent(p.id) })),
          cell(md.inline(p.name)),
          cell(p.tentacle ? component('inventory-ref', { id: p.tentacle, ink: INKS.tentacle, href: known(p.tentacle) ? tentacleHref(p.tentacle) : '' }) : ''),
          cell(escapeHtml(money(p.unitCost, true) + (p.incomplete ? '*' : '')), true, p.incomplete ? 'Something in its recipe has no cost yet, so this leaves it out.' : p.unitCost === null ? 'No recipe yet' : ''),
          cell(escapeHtml(quantity(p.produced)), true),
          cell(escapeHtml(quantity(p.sold)), true),
          cell(stockHtml(p.stock, rules.stockWarning(p)), true),
          cell(stockHtml(p.onOrder, rules.stockWarning(p)), true),
          cell(escapeHtml(money(p.materialSpend)), true, 'Produced × cost per unit, at the latest material costs'),
          cell(escapeHtml(money(p.income)), true),
          // Green while income covers what the materials cost, red once it doesn't.
          cell(p.netProfit === null ? '—' : healthHtml(p.netProfit) + (p.incomplete ? '*' : ''), true, p.netProfit === null ? 'No recipe yet, so no material spend' : 'Income less material spend' + (p.incomplete ? ', which leaves out something with no cost yet' : '')),
        ].join(''),
      })
    );
  }

  // The best-selling releases: the money from each kind of sale, with how many in brackets.
  // Nothing while Catalogs is switched off in Options.
  function releasesTable(releases) {
    if ((window.PMS_FEATURES || {}).catalogs === false) return '';
    const sales = (income, count, noun) => (count ? escapeHtml(money(income)) + component('inventory-sales-count', { text: '(' + quantity(count) + ' ' + noun + ')' }) : '—');
    const rows = releases.map((r) =>
      component('inventory-row', {
        cells: [
          cell(component('inventory-ref', { id: r.id, ink: INKS.releases, href: rules.releaseHref(r.file, r.id) })),
          cell(md.inline(r.title)),
          cell(sales(r.digital.income, r.digital.sales, r.digital.sales === 1 ? 'sale' : 'sales'), true),
          cell(sales(r.physical.income, r.physical.sold, 'sold'), true),
          cell(escapeHtml(money(r.total)), true),
          cell(sharesHtml(r.shares), true),
        ].join(''),
      })
    );
    return component('inventory-top-releases', {
      table: table([['Release'], ['Title'], ['Digital sales', true], ['Physical sales', true], ['Total income', true], ['Revenue shares', true]], rows, 'No release has sold anything yet.'),
    });
  }

  // A release's revenue shares: what's been paid out, as money out, and what's still owed in the
  // caution colour. A dash when it has none.
  function sharesHtml(shares) {
    if (!shares) return '—';
    const paid = component('inventory-money', { text: money(shares.paid ? -shares.paid : 0), out: shares.paid > 0 });
    return paid + (shares.owed ? component('inventory-share-owed', { text: '(' + money(shares.owed) + ' pending)' }) : '');
  }

  // Directors whose accounts aren't settled: what they've put in and taken out, and what the
  // business owes them (or, below £0, they owe it) in the pending colour. Nothing when all are.
  function directorsTable(directors) {
    if (!directors.length) return '';
    const rows = directors.map((d) =>
      component('inventory-row', {
        cells: [
          cell(component('inventory-ref', { id: d.id, ink: INKS.directors, href: 'inventory.html?table=directors&id=' + encodeURIComponent(d.id) })),
          cell(md.inline(d.name)),
          cell(escapeHtml(money(d.deposited)), true),
          cell(component('inventory-money', { text: money(d.withdrawn ? -d.withdrawn : 0), out: d.withdrawn > 0 }), true),
          cell(component('inventory-owed', { text: money(d.owed) }), true, d.owed > 0 ? 'The business owes this director' : 'This director owes the business'),
        ].join(''),
      })
    );
    return component('inventory-directors', { table: table([['Director'], ['Name'], ['Deposited', true], ['Withdrawn', true], ['Total owed', true]], rows, '') });
  }

  // Which part of the pending totals is money owed to or by directors and revenue shares.
  function owedNote(owed) {
    if (!owed) return '';
    const parts = [
      [owed.directorsOut, 'owed to directors'],
      [owed.directorsIn, 'owed by directors'],
      [owed.sharesOut, 'owed in revenue shares'],
      [owed.sharesIn, 'overpaid in revenue shares'],
    ].filter(([n]) => n);
    return parts.length ? 'Pending includes ' + parts.map(([n, what]) => money(n) + ' ' + what).join(', ') + '.' : '';
  }

  // ---------- health over time ----------

  // Months are YYYY-MM.
  const monthStart = (month) => dayOf(month + '-01');
  const nextMonth = (month) => {
    const [year, m] = month.split('-').map(Number);
    return m === 12 ? year + 1 + '-01' : year + '-' + String(m + 1).padStart(2, '0');
  };
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthName = (month) => MONTH_NAMES[Number(month.slice(5, 7)) - 1] + ' ' + month.slice(0, 4);

  let drawn = null; // the chart on screen, for the tooltip

  // Legend keys besides tentacle IDs.
  const OVERALL = '*overall';
  const TREND = '*trend';
  const PROJECTION = '*projection';

  // How many months the chart shows, as on the Timeline, remembered for this entity.
  const ZOOMS = [3, 6, 12];
  const ZOOM_KEY = 'pms.inventory.chartZoom.' + (window.PMS_ENTITY || '');
  let zoom = (() => {
    try {
      const saved = Number(localStorage.getItem(ZOOM_KEY));
      return ZOOMS.includes(saved) ? saved : 6;
    } catch {
      return 6;
    }
  })();
  const previousMonth = (month) => {
    const [year, m] = month.split('-').map(Number);
    return m === 1 ? year - 1 + '-12' : year + '-' + String(m - 1).padStart(2, '0');
  };
  // The lines turned on in the legend, remembered for this entity: at first only the overall
  // line and its trend, so tentacles (even new ones) and the projection start hidden.
  const SHOWN_KEY = 'pms.inventory.chartShown.' + (window.PMS_ENTITY || '');
  const shownKeys = new Set(
    (() => {
      try {
        const list = JSON.parse(localStorage.getItem(SHOWN_KEY));
        return Array.isArray(list) ? list.filter((id) => typeof id === 'string') : [OVERALL, TREND];
      } catch {
        return [OVERALL, TREND];
      }
    })()
  );
  const isOn = (key) => shownKeys.has(key);
  const saveShown = () => {
    try {
      localStorage.setItem(SHOWN_KEY, JSON.stringify([...shownKeys]));
    } catch {
      // Not remembered, but the chart still changes.
    }
  };

  // The months shown: the last `zoom` of them, up to this month or the last with a line if later.
  function shownMonths(history) {
    const now = new Date();
    const thisMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    const last = history.months.length ? history.months[history.months.length - 1].month : thisMonth;
    const list = [last > thisMonth ? last : thisMonth];
    while (list.length < zoom) list.unshift(previousMonth(list[0]));
    return list;
  }

  function healthChart(data, width) {
    const { dates, overall, tentacles } = data.history;
    if (!dates.length) return component('inventory-health-empty');
    const projection = isOn(PROJECTION) ? data.history.projection : null;
    const colourOf = (id) => colourIn(data.tentacles, id);
    const series = [{ key: OVERALL, label: 'Overall', colour: 'var(--text)', overall: true, style: 'is-overall', values: overall, projection }].concat(
      tentacles.map((t) => ({
        key: t.id,
        label: t.name,
        style: 'is-level-' + Math.min(2, t.level || 0),
        colour: colourOf(t.id),
        values: t.health,
        months: t.months,
        projection: projection && projection.tentacles.find((p) => p.id === t.id),
      }))
    );
    const shown = series.filter((s) => isOn(s.key));
    const overallOn = isOn(OVERALL);
    const shownTentacles = shown.filter((s) => !s.overall);

    // Time runs from the start of the first month shown to the end of the last, so each month's
    // bars sit over the dates they add up, then on through the projection's six months.
    const monthList = shownMonths(data.history);
    const future = projection ? projection.months.filter((m) => m.month > monthList[monthList.length - 1]).map((m) => m.month) : [];
    const axisMonths = monthList.concat(future);
    const first = monthStart(monthList[0]);
    const end = monthStart(nextMonth(axisMonths[axisMonths.length - 1]));
    const shownEnd = monthStart(nextMonth(monthList[monthList.length - 1]));
    const firstDate = monthList[0] + '-01';
    // The dates inside, and the last one before, whose health carries on into the first month.
    const inside = dates.map((d, i) => i).filter((i) => dates[i] >= firstDate);
    const before = (inside.length ? inside[0] : dates.length) - 1;
    // Each line's points: where it stood when the months shown begin, then each date inside.
    const pointsOf = (values) => {
      const points = before >= 0 ? [{ day: first, value: values[before] }] : [];
      inside.forEach((i) => points.push({ day: dayOf(dates[i]), value: values[i], index: i }));
      // Nothing new in these months: the health just carried on to their end.
      if (!inside.length && points.length) points.push({ day: shownEnd, value: points[0].value });
      return points;
    };
    // A line's projection carries it on from where it ends, a point at the end of each projected
    // month: last year's same month, 10% of the average monthly profit, and the repeating
    // payments due in it.
    const projectedOf = (s) => {
      if (!future.length || !s.projection) return [];
      const last = pointsOf(s.values).pop();
      const start = { day: last ? Math.min(last.day, monthStart(future[0])) : first, value: s.projection.start };
      return [start].concat(
        future.map((month) => {
          const m = s.projection.months.find((p) => p.month === month);
          return { day: monthStart(nextMonth(month)), value: m.value, month, in: m.in, out: m.out, lastYear: m.lastYear, growth: m.growth, recurringIn: m.recurringIn, recurringOut: m.recurringOut };
        })
      );
    };

    // The bars: the overall money in and out while the overall line shows, or else the shown
    // tentacles' added up. Projected months are drawn as outlines.
    const add = (list, pick) => Math.round(list.reduce((n, item) => n + (pick(item) || 0), 0) * 100) / 100;
    const months = monthList.map((month) => {
      const i = data.history.months.findIndex((m) => m.month === month);
      if (i === -1) return { month, in: 0, out: 0 };
      if (overallOn) return data.history.months[i];
      return { month, in: add(shownTentacles, (s) => s.months[i].in), out: add(shownTentacles, (s) => s.months[i].out) };
    });
    const barLines = overallOn ? [series[0]] : shownTentacles;
    const futureBars = future.map((month) => {
      const of = (s) => (s.projection ? s.projection.months.find((p) => p.month === month) : null) || {};
      return { month, in: add(barLines, (s) => of(s).in), out: add(barLines, (s) => of(s).out), projected: true };
    });

    // The overall trend across the months shown, a straight line through its points, drawn from
    // edge to edge so it carries on past the last date as a rough forecast; and the projected
    // trend, fitted through those points and the projected months together, so the two show how
    // the projected sales (less their costs) would bend it.
    const overallPoints = pointsOf(overall);
    const trend = isOn(TREND) ? trendOf(overallPoints) : null;
    const trendEnds = trend ? [first, end] : [];
    const overallProjected = projectedOf(series[0]);
    const projectedTrend = overallProjected.length > 1 ? trendOf(overallPoints.concat(overallProjected.slice(1))) : null;
    const projectedEnds = projectedTrend ? [first, end] : [];

    const all = [0].concat(
      shown.flatMap((s) => pointsOf(s.values).concat(projectedOf(s)).map((p) => p.value)),
      months.concat(futureBars).flatMap((m) => [m.in, -m.out]),
      trendEnds.map((day) => trend(day)),
      projectedEnds.map((day) => projectedTrend(day))
    );
    const scale = niceScale(Math.min(...all), Math.max(...all));
    const plotRight = width - PAD.right;
    const xOfDay = (day) => r1(PAD.left + ((day - first) / (end - first)) * (plotRight - PAD.left));
    const x = (i) => xOfDay(dayOf(dates[i]));
    const y = (v) => r1(H - PAD.bottom - ((v - scale.bottom) / (scale.top - scale.bottom)) * (H - PAD.top - PAD.bottom));

    let body = '';
    for (let v = scale.bottom; v <= scale.top + scale.step / 2; v += scale.step) {
      const value = Number(v.toFixed(6));
      body += component('chart-gridline', { x1: PAD.left, x2: plotRight, y: y(value) });
      body += component('chart-tick', { x: PAD.left - 8, y: y(value) + 4, anchor: 'end', text: tickMoney(value) });
    }

    // Each month's money in rises from £0 and its money out falls from it, behind the lines.
    // Months are named under their bars, as many as fit at about 80px each, always the latest.
    const bandOf = (month) => {
      const left = xOfDay(monthStart(month));
      return { left, band: xOfDay(monthStart(nextMonth(month))) - left };
    };
    months.concat(futureBars).forEach((m) => {
      const { left, band } = bandOf(m.month);
      const barWidth = r1(Math.min(32, Math.max(3, band * 0.5)));
      const barLeft = r1(left + (band - barWidth) / 2);
      if (m.in) body += component('inventory-health-bar', { series: 'complete', projected: m.projected, d: barPath(barLeft, barWidth, y(0), y(m.in)) });
      if (m.out) body += component('inventory-health-bar', { series: 'alert', projected: m.projected, d: barPath(barLeft, barWidth, y(0), y(-m.out)) });
    });
    const every = Math.ceil(axisMonths.length / Math.max(1, Math.floor((plotRight - PAD.left) / 80)));
    axisMonths.forEach((month, i) => {
      const { left, band } = bandOf(month);
      if ((monthList.length - 1 - i) % every === 0) body += component('chart-tick', { x: r1(left + band / 2), y: H - 8, anchor: 'middle', text: monthName(month) });
    });
    body += component('chart-gridline', { x1: PAD.left, x2: plotRight, y: y(0) });
    body += component('chart-crosshair', { top: PAD.top, bottom: H - PAD.bottom });

    // The trends behind the lines, then tentacles, so the overall line and its projection sit on top.
    const straight = (fit, ends) => ends.map((day, k) => (k ? 'L' : 'M') + xOfDay(day) + ' ' + y(fit(day))).join(' ');
    if (trend) body += component('inventory-health-line', { colour: TREND_COLOUR, style: 'is-trend', d: straight(trend, trendEnds) });
    if (projectedTrend) body += component('inventory-health-line', { colour: TREND_COLOUR, style: 'is-projected-trend', d: straight(projectedTrend, projectedEnds) });
    const path = (points) => points.map((p, k) => (k ? 'L' : 'M') + xOfDay(p.day) + ' ' + y(p.value)).join(' ');
    shownTentacles.concat(shown.filter((s) => s.overall)).forEach((s) => {
      // A tentacle's projection is a sparser version of its own line; the overall's is thick and dashed.
      const projected = projectedOf(s);
      if (projected.length > 1) body += component('inventory-health-line', { colour: s.colour, style: s.overall ? 'is-projection' : s.style + ' is-projected', d: path(projected) });
      const points = pointsOf(s.values);
      if (points.length > 1) body += component('inventory-health-line', { colour: s.colour, style: s.style, d: path(points) });
      // A single point has no line to draw, so it's a dot; otherwise only the overall's latest.
      const last = points[points.length - 1];
      if (last && (points.length === 1 || s.overall)) body += component('inventory-health-dot', { colour: s.colour, x: xOfDay(last.day), y: y(last.value), r: s.overall ? 4 : 3 });
    });

    // A hover band for each date shown, reaching halfway to its neighbours, then one for each
    // projected month.
    const hit = (left, right, index, label) => component('chart-hit', { x: r1(left), y: PAD.top, width: r1(Math.max(1, right - left)), height: H - PAD.top - PAD.bottom, index, label });
    const projectedX = future.map((month) => xOfDay(monthStart(nextMonth(month))));
    const actualEnd = future.length ? xOfDay(Math.min(overallPoints.length ? overallPoints[overallPoints.length - 1].day : first, monthStart(future[0]))) : plotRight;
    inside.forEach((i, k) => {
      const left = k ? (x(inside[k - 1]) + x(i)) / 2 : PAD.left;
      const right = k < inside.length - 1 ? (x(i) + x(inside[k + 1])) / 2 : Math.max(actualEnd, x(i) + 1);
      body += hit(left, right, i, displayDate(dates[i]) + ': ' + formatMoney(overall[i]));
    });
    projectedX.forEach((px, k) => {
      const left = k ? (projectedX[k - 1] + px) / 2 : actualEnd;
      const right = k < projectedX.length - 1 ? (px + projectedX[k + 1]) / 2 : plotRight;
      body += hit(left, right, 'p' + k, 'Projected for ' + monthName(future[k]));
    });

    drawn = {
      series: shown,
      dates,
      months,
      x,
      plotRight,
      future,
      futureBars,
      projectedX,
      projections: shown.map((s) => ({ s, points: projectedOf(s).slice(1) })).filter((p) => p.points.length),
    };
    return component('inventory-health-chart', {
      zooms: ZOOMS.map((months) => component('inventory-health-zoom', { months, pressed: String(months === zoom) })).join(''),
      legend:
        series.map((s) => component('inventory-health-key', { key: s.key, off: !isOn(s.key), colour: s.colour, style: s.style, label: s.label })).join('') +
        component('inventory-health-key', { key: TREND, off: !isOn(TREND), colour: TREND_COLOUR, style: 'is-trend', label: 'Trend' }) +
        (data.history.projection ? component('inventory-health-key', { key: PROJECTION, off: !isOn(PROJECTION), colour: 'var(--text)', style: 'is-projection', label: 'Projection' }) : '') +
        component('inventory-health-bar-key', { series: 'complete', label: 'In each month' }) +
        component('inventory-health-bar-key', { series: 'alert', label: 'Out each month' }),
      svg: component('chart-svg', { width, height: H, label: 'Financial health over the last ' + zoom + ' months', body }),
    });
  }

  function drawHealth(data) {
    const host = contentEl.querySelector('[data-health-chart]');
    if (host) host.innerHTML = healthChart(data, Math.max(320, Math.round(host.clientWidth)));
  }

  function showTip(hit) {
    const card = hit.closest('[data-chart]');
    const tip = card.querySelector('.chart-tip');
    let at;
    if (hit.dataset.index.startsWith('p')) {
      // A projected month: where each shown line reaches, what it's based on, and its projected
      // money in and out.
      const k = Number(hit.dataset.index.slice(1));
      at = drawn.projectedX[k];
      const basis = (drawn.projections[0] || { points: [] }).points[k];
      const repeating = basis && basis.recurringIn - basis.recurringOut;
      tip.innerHTML =
        component('chart-tip-head', { date: 'Projected for ' + monthName(drawn.future[k]) }) +
        drawn.projections.map(({ s, points }) => component('inventory-health-tip-row', { colour: s.colour, style: s.overall ? 'is-projection' : s.style, value: formatMoney(points[k].value), label: s.label })).join('') +
        (basis
          ? component('inventory-health-tip-note', {
              text:
                monthName(basis.lastYear.month) +
                (basis.growth < 0 ? ', less 10% of the average monthly loss (' : ', plus 10% of the average monthly profit (') + formatMoney(Math.abs(basis.growth)) + ')' +
                (repeating || basis.recurringIn ? ', with ' + formatMoney(repeating) + ' of repeating payments' : ''),
            })
          : '') +
        monthTip(drawn.futureBars[k]);
    } else {
      const i = Number(hit.dataset.index);
      at = drawn.x(i);
      tip.innerHTML =
        component('chart-tip-head', { date: displayDate(drawn.dates[i]) }) +
        drawn.series.map((s) => component('inventory-health-tip-row', { colour: s.colour, style: s.style, value: formatMoney(s.values[i]), label: s.label })).join('') +
        monthTip(drawn.months.find((m) => drawn.dates[i].startsWith(m.month)));
    }
    const cross = card.querySelector('.chart-crosshair');
    cross.setAttribute('x1', at);
    cross.setAttribute('x2', at);
    cross.setAttribute('visibility', 'visible');
    tip.hidden = false;
    // In the top corner away from the crosshair, so it never covers the point being read.
    tip.classList.toggle('is-left', at > (PAD.left + drawn.plotRight) / 2);
  }

  // The month's totals under the date's figures, as the bars behind them show.
  const monthTip = (m) =>
    component('inventory-health-tip-month', { month: monthName(m.month) }) +
    component('inventory-health-tip-bar', { series: 'complete', value: formatMoney(m.in), label: 'in' }) +
    component('inventory-health-tip-bar', { series: 'alert', value: formatMoney(m.out ? -m.out : 0), label: 'out' });

  function hideTip(card) {
    card.querySelector('.chart-crosshair').setAttribute('visibility', 'hidden');
    card.querySelector('.chart-tip').hidden = true;
  }

  // A zoom chip picks how many months show, remembered for this entity in this browser.
  contentEl.addEventListener('click', (e) => {
    const chip = e.target.closest && e.target.closest('[data-health-zoom]');
    if (!chip || !latest) return;
    zoom = Number(chip.dataset.healthZoom);
    try {
      localStorage.setItem(ZOOM_KEY, String(zoom));
    } catch {
      // Not remembered, but the chart still changes.
    }
    drawHealth(latest);
    const again = contentEl.querySelector(`[data-health-zoom="${zoom}"]`);
    if (again) again.focus();
  });

  // A legend entry turns its line on or off, remembered for this entity in this browser.
  contentEl.addEventListener('click', (e) => {
    const key = e.target.closest && e.target.closest('[data-series-toggle]');
    if (!key || !latest) return;
    const id = key.dataset.seriesToggle;
    if (shownKeys.has(id)) shownKeys.delete(id);
    else shownKeys.add(id);
    saveShown();
    drawHealth(latest);
    const again = [...contentEl.querySelectorAll('[data-series-toggle]')].find((b) => b.dataset.seriesToggle === id);
    if (again) again.focus();
  });

  const hitOf = (e) => e.target.closest && e.target.closest('.chart-hit');
  contentEl.addEventListener('pointerover', (e) => hitOf(e) && showTip(hitOf(e)));
  contentEl.addEventListener('focusin', (e) => hitOf(e) && showTip(hitOf(e)));
  contentEl.addEventListener('pointerout', (e) => hitOf(e) && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.chart-hit')) && hideTip(hitOf(e).closest('[data-chart]')));
  contentEl.addEventListener('focusout', (e) => hitOf(e) && hideTip(hitOf(e).closest('[data-chart]')));

  // ---------- page ----------

  let latest = null;

  function render(data) {
    latest = data;
    setDateFormat(data.dateFormat);
    const t = data.totals;
    // Only worth the brackets when something is pending.
    const settled = t.pendingIn || t.pendingOut ? Math.round((t.health + (t.pendingIn || 0) - (t.pendingOut || 0)) * 100) / 100 || 0 : undefined;
    contentEl.innerHTML = component('inventory-overview', {
      facts: total('Money in', t.in, t.pendingIn) + total('Money out', t.out ? -t.out : 0, t.pendingOut ? -t.pendingOut : 0, 'out') + total('Financial health', t.health, 0, 'health', settled),
      tentacles: table(
        [['Tentacle'], ['In', true], ['Out', true], ['Health', true], ['Pending in', true], ['Pending out', true], ['With sub-tentacles', true]],
        tentacleRows(data.tentacles),
        'No tentacles yet.'
      ),
      owedNote: owedNote(t.owed),
      directors: directorsTable(data.directors || []),
      releases: releasesTable(data.topReleases),
      products: table(
        [['Cat ID'], ['Name'], ['Tentacle'], ['Cost per unit', true], ['Produced', true], ['Sold', true], ['Stock', true], ['On order', true], ['Material spend', true], ['Income', true], ['Profit', true]],
        productRows(data.products, data.tentacles),
        'No products yet.'
      ),
    });
    drawHealth(data);
  }

  // The chart is drawn at the card's width, so its text stays the same size: redrawn when that changes.
  let resizing = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => latest && drawHealth(latest), 100);
  });

  function load() {
    return getJson('api/inventory-overview')
      .then(render)
      .catch((err) => {
        contentEl.innerHTML = loadError('the inventory', err);
      });
  }

  window.PMS.status.onChange(load);
  load();
})();
