import { DesignContext } from "./DesignCalendar";
import { Day, formatBreak, hasLabel } from "./model";

const HEAVY = "800 Archivo";
const NARROW = "600 Archivo Narrow";

/** One line per month, aligned by weekday, so that weekends form vertical stripes. */
export function raster({ pen, year, labels, monthName, dayName, width: W, height: H, palette: p }: DesignContext) {
  const margin = 140;
  const left = 560;
  const cell = (W - margin - left) / 37;
  const top = 700;
  const rowH = (H - 90 - top) / 12;
  const r = 38;
  const x = (col: number) => left + col * cell + cell / 2;
  const col = (d: Day) => ((year.months[d.month - 1][0].dow + 6) % 7) + d.day - 1;

  pen.rect(0, 0, W, H, p.paper);
  pen.text(year.year, margin - 24, 500, { font: HEAVY, size: 560, color: p.accent });

  for (let c = 0; c < 37; c++) {
    if (c % 7 === 5) {
      pen.rect(left + c * cell, top - 80, cell * Math.min(2, 37 - c), 12 * rowH + 80, p.weekend);
    }
    pen.text(dayName((c + 1) % 7), x(c), top - 28, { font: NARROW, size: 38, color: p.ink, align: "center" });
  }

  drawLegend();

  year.months.forEach((days, m) => {
    const y0 = top + m * rowH;
    pen.rect(margin, y0, W - 2 * margin, 4, p.ink);
    pen.text(monthName(m + 1), margin, y0 + 78, { font: HEAVY, size: 64, color: p.ink, maxWidth: left - margin - 30 });

    const y1 = y0 + 12 + r;
    for (const b of year.breaks) {
      const here = b.days.filter((d) => d.month === m + 1);
      if (!here.length) continue;
      const a = x(col(here[0]));
      const z = x(col(here[here.length - 1]));
      pen.capsule(a - r, y1 - r, z - a + 2 * r, 2 * r, p.ink);
    }
    days.forEach((d) => drawDay(d, x(col(d)), y1));
  });
  pen.rect(margin, top + 12 * rowH, W - 2 * margin, 4, p.ink);

  function drawDay(d: Day, cx: number, y: number) {
    let ink = d.schoolHoliday ? p.paper : p.ink;
    if (d.bankHoliday) {
      pen.dot(cx, y, r, p.accent);
      ink = p.paper;
    } else if (!d.schoolHoliday) {
      pen.dot(cx, y, r - 2, p.paper, p.ink, 4);
    }
    pen.text(d.day, cx, y, { font: HEAVY, size: 38, color: ink, align: "center", middle: true });

    // Second dot: birthday or free for a sticker
    const y2 = y + 2 * r + 6;
    if (d.birthdays.length) {
      const family = d.birthdays.some((b) => b.family);
      pen.dot(cx, y2, r - 2, family ? p.family : p.birthday);
      const age = d.birthdays.length === 1 ? d.birthdays[0].age : undefined;
      if (age) {
        pen.text(age, cx, y2, { font: HEAVY, size: 36, color: p.ink, align: "center", middle: true });
      }
    } else {
      pen.dot(cx, y2, r - 2, undefined, p.line, 3);
    }

    const names = d.birthdays.map((b) => b.name);
    if (d.bankHoliday) names.unshift(d.bankHolidayShort);
    // Without a label next door there is room for long names in full size
    const crowded = [d.day - 2, d.day].some((i) => hasLabel(year.months[d.month - 1][i]));
    names.slice(0, 2).forEach((name, i) => {
      const color = i === 0 && d.bankHoliday ? p.accent : p.ink;
      pen.text(name, cx, y2 + r + 23 + i * 23, { font: NARROW, size: 28, color, align: "center", maxWidth: crowded ? cell - 4 : cell * 1.6 });
    });
  }

  function drawLegend() {
    const lx = 1760;
    const items: [string, string][] = [
      [p.accent, labels.bankHoliday],
      [p.ink, labels.schoolHoliday],
      [p.family, labels.family],
      [p.birthday, labels.birthday],
    ];
    items.forEach(([color, label], i) => {
      const y = 180 + i * 92;
      pen.dot(lx, y, 32, color);
      pen.text(label, lx + 62, y, { font: NARROW, size: 46, color: p.ink, middle: true });
    });
    year.breaks.forEach((b, i) => {
      const bx = 2560 + Math.floor(i / 5) * 1150;
      const y = 150 + (i % 5) * 80;
      pen.text(formatBreak(b), bx, y, { font: HEAVY, size: 42, color: p.ink, middle: true });
      pen.text(b.name, bx + 400, y, { font: NARROW, size: 46, color: p.ink, middle: true });
    });
  }
}
