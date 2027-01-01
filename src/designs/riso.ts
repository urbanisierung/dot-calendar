import { DesignContext } from "./DesignCalendar";
import { Day, formatBreak } from "./model";

const BOLD = "700 Gabarito";
const TEXT = "500 Gabarito";

/** The classic month columns with three dots per day, printed in three spot colours. */
export function riso({ pen, year, labels, monthName, dayName, width: W, height: H, palette: p }: DesignContext) {
  const margin = 130;
  const top = 640;
  const rowH = 88;
  const r = 38;
  const pitch = 84;
  const colW = (W - 2 * margin) / 12;

  pen.rect(0, 0, W, H, p.paper);

  // Overlapping ink circles that run off the top edge
  pen.ctx.save();
  pen.ctx.globalCompositeOperation = "multiply";
  pen.dot(1560, 40, 370, p.yellow);
  pen.dot(1960, 130, 300, p.coral);
  pen.dot(2290, -20, 260, p.blue);
  pen.ctx.restore();

  pen.text(year.year, margin - 14, 420, { font: BOLD, size: 440, color: p.blue });

  // Legend
  const lx = 2760;
  const item = (x: number, y: number, draw: (x: number, y: number) => void, label: string) => {
    draw(x, y);
    pen.text(label, x + 65, y, { font: TEXT, size: 38, color: p.ink, middle: true });
  };
  item(lx, 150, (x, y) => pen.dot(x, y, 30, p.yellow), labels.family);
  item(lx, 235, (x, y) => pen.dot(x, y, 30, p.blue), labels.birthday);
  item(lx, 320, (x, y) => pen.dot(x, y, 30, p.ink), labels.bankHoliday);
  item(lx, 405, (x, y) => pen.dot(x, y, 30, p.coral), labels.schoolHoliday);
  year.breaks.forEach((b, i) => {
    const x = 3420 + Math.floor(i / 5) * 730;
    const y = 120 + (i % 5) * 85;
    pen.text(b.name, x, y - 2, { font: BOLD, size: 34, color: p.ink });
    pen.text(formatBreak(b), x, y + 36, { font: TEXT, size: 32, color: p.ink });
  });

  year.months.forEach((days, m) => {
    const x0 = margin + m * colW;
    const slot = (i: number) => x0 + 120 + r + i * pitch;
    const rowY = (d: number) => top + (d - 1) * rowH + rowH / 2;

    pen.text(monthName(m + 1), x0, top - 40, { font: BOLD, size: 66, color: p.blue, maxWidth: colW - 36 });

    // Weekend bands
    for (const d of days) {
      if (d.weekend) {
        const first = d.dow === 6 || d.day === 1;
        const last = d.dow === 0 || d.day === days.length;
        if (first) {
          const h = (last ? 1 : 2) * rowH;
          pen.ctx.fillStyle = p.weekend;
          pen.ctx.fillRect(x0 - 12, rowY(d.day) - rowH / 2, colW - 20, h);
        }
      }
    }

    // School breaks: one long bar behind the third dot, across the days of this month
    for (const b of year.breaks) {
      const here = b.days.filter((d) => d.month === m + 1);
      if (!here.length) continue;
      const y1 = rowY(here[0].day) - r;
      const y2 = rowY(here[here.length - 1].day) + r;
      pen.capsule(slot(2) - r, y1, 2 * r, y2 - y1, p.coral);
    }

    days.forEach((d) => drawDay(d, slot, x0, rowY(d.day)));
  });

  function drawDay(d: Day, slot: (i: number) => number, x0: number, y: number) {
    const ink = d.bankHoliday ? p.coralDark : p.ink;
    pen.text(d.day, x0 + 44, y, { font: BOLD, size: 44, color: ink, align: "right", middle: true });
    pen.text(dayName(d.dow), x0 + 54, y, { font: TEXT, size: 28, color: ink, middle: true });

    for (let i = 0; i < 3; i++) {
      const onBar = i === 2 && d.schoolHoliday;
      pen.dot(slot(i), y, onBar ? r - 9 : r - 2, onBar ? p.coralLight : p.paper, onBar ? undefined : p.line, 4);
    }

    const busy = d.birthdays.length > 0;
    if (d.bankHoliday) {
      if (busy) {
        pen.dot(slot(2), y, r - 6, p.ink);
      } else {
        label(slot(0) - r, y, 2 * pitch + 2 * r, p.ink, p.paper, d.bankHolidayShort);
      }
    }
    if (busy) {
      const family = d.birthdays.some((b) => b.family);
      const text = d.birthdays.map((b) => b.name).join(" + ");
      // Long texts take the third dot as well, unless a public holiday needs it
      const dots = text.length > 10 && !d.bankHoliday ? 3 : 2;
      label(slot(0) - r, y, (dots - 1) * pitch + 2 * r, family ? p.yellow : p.blue, family ? p.ink : p.paper,
        text);
    }
  }

  function label(x: number, y: number, w: number, fill: string, color: string, text: string) {
    pen.capsule(x, y - r + 2, w, 2 * r - 4, fill);
    pen.text(text, x + w / 2, y, { font: BOLD, size: 36, color, align: "center", middle: true, maxWidth: w - 34 });
  }
}
