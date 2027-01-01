import { DesignContext } from "./DesignCalendar";
import { Day, formatBreak, formatDay } from "./model";
import { mix } from "./Pen";

const LIGHT = "300 Jost";
const MEDIUM = "500 Jost";

/** The whole year as one spiral: January 1st outside at the top, December 31st in the centre. */
export function spirale({ pen, year, labels, monthName, width: W, height: H, palette: p, monthColors }: DesignContext) {
  pen.rect(0, 0, W, H, p.ground);

  const cx = W - H / 2 - 30;
  const cy = H / 2;
  const points = spiral(year.days.length, 1640, 300);
  const r = points.pitch * 0.44;

  year.days.forEach((d, i) => {
    const { x, y } = points.at[i];
    drawDay(d, cx + x, cy + y);
  });

  // The next year waits in the middle
  pen.dot(cx, cy, 170, p.sun);
  pen.text(year.year + 1, cx, cy, { font: MEDIUM, size: 124, color: p.ground, align: "center", middle: true });

  drawPanel();

  function drawDay(d: Day, x: number, y: number) {
    const color = monthColors[d.month - 1];
    let fill = mix(p.ground, color, d.weekend ? 0.42 : 0.16);
    let ink = d.weekend ? p.text : color;
    if (d.schoolHoliday) {
      fill = color;
      ink = p.ground;
    }
    if (d.bankHoliday) {
      fill = p.text;
      ink = p.ground;
    }
    pen.dot(x, y, r, fill);
    if (d.birthdays.length) {
      const ring = d.birthdays.some((b) => b.family) ? p.sun : p.birthday;
      pen.dot(x, y, r - 1, p.ground);
      pen.dot(x, y, r - 7, undefined, ring, 14);
      pen.dot(x, y, r - 20, fill);
    }
    if (d.day === 1) {
      pen.text(monthName(d.month).slice(0, 3), x, y, { font: MEDIUM, size: r * 0.88, color: ink, align: "center", middle: true, maxWidth: r * 1.35 });
    } else {
      pen.text(d.day, x, y, { font: MEDIUM, size: r * 0.8, color: ink, align: "center", middle: true });
    }
  }

  function drawPanel() {
    const x = 150;
    pen.text(year.year, x - 18, 470, { font: LIGHT, size: 520, color: p.text });

    // Birthdays, two columns
    const birthdays = [];
    year.days.forEach((d) => d.birthdays.forEach((b) => birthdays.push({ d, b })));
    let y = 660;
    if (birthdays.length) {
      heading(labels.birthdays, x, y);
      const rows = Math.ceil(birthdays.length / 2);
      birthdays.forEach(({ d, b }, i) => {
        const bx = x + Math.floor(i / rows) * 600;
        const by = y + 75 + (i % rows) * 60;
        pen.dot(bx + 14, by - 13, 11, undefined, b.family ? p.sun : p.birthday, 7);
        pen.text(formatDay(d), bx + 48, by, { font: MEDIUM, size: 38, color: mix(p.ground, p.text, 0.75) });
        const w = pen.text(b.name, bx + 170, by, { font: MEDIUM, size: 40, color: b.family ? p.sun : p.text, maxWidth: 290 });
        if (b.age) {
          pen.text(b.age, bx + 184 + w, by, { font: LIGHT, size: 38, color: mix(p.ground, p.text, 0.75) });
        }
      });
      y += 75 + rows * 60 + 70;
    }

    heading(labels.schoolHoliday, x, y);
    year.breaks.forEach((b, i) => list(b.name, formatBreak(b), monthColors[b.days[0].month - 1], x, y + 75 + i * 60));
    y += 75 + year.breaks.length * 60 + 70;

    // Kept to the left edge, because the spiral bulges towards the middle of the sheet
    heading(labels.bankHolidays, x, y);
    year.days
      .filter((d) => d.bankHoliday)
      .forEach((d, i) => {
        list(d.bankHoliday, formatDay(d), p.text, x, y + 75 + i * 60);
      });
  }

  function heading(text: string, x: number, y: number) {
    pen.text(text, x, y, { font: MEDIUM, size: 54, color: p.text });
  }

  function list(name: string, date: string, color: string, x: number, y: number) {
    pen.dot(x + 14, y - 13, 13, color);
    pen.text(date, x + 48, y, { font: MEDIUM, size: 38, color: mix(p.ground, p.text, 0.75) });
    pen.text(name, x + 360, y, { font: MEDIUM, size: 40, color: p.text, maxWidth: 560 });
  }
}

/** Evenly spaced points on a clockwise spiral whose turns are as far apart as its points. */
export function spiral(count: number, outer: number, inner: number) {
  const pitch = Math.sqrt((Math.PI * (outer * outer - inner * inner)) / count);
  const at: { x: number; y: number }[] = [];
  let angle = 0;
  for (let i = 0; i < count; i++) {
    const radius = outer - (pitch * angle) / (2 * Math.PI);
    at.push({ x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius });
    angle += pitch / radius;
  }
  return { pitch, at };
}
