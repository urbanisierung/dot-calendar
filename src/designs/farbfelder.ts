import { DesignContext } from "./DesignCalendar";
import { Day, formatBreak, hasLabel } from "./model";
import { mix } from "./Pen";

const BOLD = "600 Fredoka";
const TEXT = "500 Fredoka";

/** Twelve flat colour fields, one month grid in each. */
export function farbfelder({ pen, year, labels, monthName, dayName, width: W, height: H, palette: p, monthColors }: DesignContext) {
  const side = 660;
  const tileW = (W - side) / 4;
  const tileH = H / 3;

  pen.rect(0, 0, W, H, p.side);
  drawSide();

  year.months.forEach((days, m) => {
    const x0 = side + (m % 4) * tileW;
    const y0 = Math.floor(m / 4) * tileH;
    const ground = monthColors[m];
    pen.rect(x0, y0, tileW + 1, tileH + 1, ground);

    const padX = 60;
    const cell = (tileW - 2 * padX) / 7;
    const rowH = 141;
    const r = 49;
    const offset = (days[0].dow + 6) % 7;
    const cx = (c: number) => x0 + padX + c * cell + cell / 2;
    const cy = (row: number) => y0 + 330 + row * rowH;

    pen.text(monthName(m + 1), x0 + padX + 24, y0 + 165, { font: BOLD, size: 124, color: p.ink });
    for (let c = 0; c < 7; c++) {
      pen.text(dayName((c + 1) % 7), cx(c), y0 + 248, { font: TEXT, size: 36, color: p.ink, align: "center" });
    }

    // School breaks: one bar per week
    for (const b of year.breaks) {
      const here = b.days.filter((d) => d.month === m + 1);
      const rows = new Map<number, number[]>();
      for (const d of here) {
        const i = offset + d.day - 1;
        const row = Math.floor(i / 7);
        rows.set(row, [...(rows.get(row) || []), i % 7]);
      }
      rows.forEach((cols, row) => {
        const a = cx(cols[0]);
        const z = cx(cols[cols.length - 1]);
        pen.capsule(a - r, cy(row) - r, z - a + 2 * r, 2 * r, p.white);
      });
    }

    days.forEach((d) => {
      const i = offset + d.day - 1;
      drawDay(d, cx(i % 7), cy(Math.floor(i / 7)), r, cell, ground);
    });
  });

  function drawDay(d: Day, x: number, y: number, r: number, cell: number, ground: string) {
    let ink = p.ink;
    if (!d.schoolHoliday) {
      pen.dot(x, y, r, mix(ground, d.weekend ? p.ink : p.white, d.weekend ? 0.14 : 0.4));
    }
    if (d.birthdays.length) {
      const family = d.birthdays.some((b) => b.family);
      pen.flower(x, y, r + 5, family ? p.family : p.birthday);
      ink = p.white;
    }
    if (d.bankHoliday) {
      pen.dot(x, y, d.birthdays.length ? r - 14 : r, p.ink);
      ink = p.white;
    }
    pen.text(d.day, x, y, { font: BOLD, size: 46, color: ink, align: "center", middle: true });

    const names = d.birthdays.map((b) => b.name);
    const text = names.length ? names.join(" + ") : d.bankHolidayShort;
    if (text) {
      const crowded = [d.day - 2, d.day].some((i) => hasLabel(year.months[d.month - 1][i]));
      pen.text(text, x, y + r + 30, { font: BOLD, size: 30, color: p.ink, align: "center", maxWidth: crowded ? cell - 6 : cell * 1.6 });
    }
  }

  function drawSide() {
    const x = 90;
    const digits = `${year.year}`;
    pen.text(digits.slice(0, 2), x - 12, 450, { font: BOLD, size: 440, color: p.white });
    pen.text(digits.slice(2), x - 12, 820, { font: BOLD, size: 440, color: p.white });

    const legend: [(x: number, y: number) => void, string][] = [
      [(lx, y) => pen.flower(lx, y, 42, p.family), labels.family],
      [(lx, y) => pen.flower(lx, y, 42, p.birthday), labels.birthday],
      [(lx, y) => pen.dot(lx, y, 38, p.ink, p.white, 5), labels.bankHoliday],
      [(lx, y) => pen.capsule(lx - 38, y - 26, 76, 52, p.white), labels.schoolHoliday],
    ];
    legend.forEach(([draw, label], i) => {
      const y = 1220 + i * 120;
      draw(x + 42, y);
      pen.text(label, x + 110, y, { font: TEXT, size: 44, color: p.white, middle: true, maxWidth: side - x - 150 });
    });

    let y = 1900;
    year.breaks.forEach((b) => {
      pen.text(b.name, x, y, { font: BOLD, size: 46, color: p.white, maxWidth: side - 2 * x });
      pen.text(formatBreak(b), x, y + 54, { font: TEXT, size: 42, color: p.white });
      y += 155;
    });
  }
}
