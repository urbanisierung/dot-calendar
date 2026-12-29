import * as fs from "fs";
import { DotDate, DotFlag } from "../dot-calendar/DotCalendarProperties.type";

const CONFIG_DIR = `${__dirname}/../../config`;

type Range = [name: string, start: string, end: string];

/**
 * School breaks in Baden-Württemberg, first and last day as MM-DD.
 * Only the part inside the calendar year is listed. Add a new block for each year.
 */
export const SCHOOL_HOLIDAYS: Record<number, Range[]> = {
  2027: [
    // 2026/2027. The movable days are set by each school, so adjust them to yours.
    ["Weihnachtsferien", "01-01", "01-09"],
    ["Faschingsferien", "02-06", "02-13"],
    ["Beweglicher Ferientag", "03-24", "03-24"],
    ["Osterferien", "03-25", "04-03"],
    ["Beweglicher Ferientag", "05-07", "05-07"],
    ["Pfingstferien", "05-15", "05-29"],
    ["Sommerferien", "07-29", "09-11"],
    // 2027/2028, https://km.baden-wuerttemberg.de/de/service/ferien
    // The movable days of the schools for autumn 2027 are not known yet.
    ["Herbstferien", "11-02", "11-06"],
    ["Weihnachtsferien", "12-23", "12-31"],
  ],
};

/** Easter Sunday in the Gregorian calendar (Meeus/Jones/Butcher). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

function toDotDate(date: Date): DotDate {
  return { month: date.getMonth() + 1, day: date.getDate() };
}

/** All public holidays in Baden-Württemberg. */
export function bankHolidays(year: number): DotFlag[] {
  const easter = easterSunday(year);
  const fromEaster = (days: number) =>
    new Date(year, easter.getMonth(), easter.getDate() + days);
  const holidays: [title: string, date: Date, short?: string][] = [
    ["Neujahr", new Date(year, 0, 1)],
    ["Heilige Drei Könige", new Date(year, 0, 6), "Hl. 3 Könige"],
    ["Karfreitag", fromEaster(-2)],
    ["Ostermontag", fromEaster(1)],
    ["Tag der Arbeit", new Date(year, 4, 1)],
    ["Christi Himmelfahrt", fromEaster(39), "Himmelfahrt"],
    ["Pfingstmontag", fromEaster(50)],
    ["Fronleichnam", fromEaster(60)],
    ["Tag der Deutschen Einheit", new Date(year, 9, 3), "Dt. Einheit"],
    ["Allerheiligen", new Date(year, 10, 1)],
    ["1. Weihnachtsfeiertag", new Date(year, 11, 25), "1. Feiertag"],
    ["2. Weihnachtsfeiertag", new Date(year, 11, 26), "2. Feiertag"],
  ];
  return holidays.map(([title, date, short]) => ({
    title,
    ...(short ? { short } : {}),
    column: 2,
    type: "bank-holiday",
    range: [toDotDate(date)],
  }));
}

export function schoolHolidays(year: number): DotFlag[] {
  const breaks = SCHOOL_HOLIDAYS[year];
  if (!breaks) {
    throw new Error(`Add the school holidays of ${year} to SCHOOL_HOLIDAYS first`);
  }
  return breaks.map(([title, start, end]) => {
    const [startMonth, startDay] = start.split("-").map(Number);
    const [endMonth, endDay] = end.split("-").map(Number);
    const last = new Date(year, endMonth - 1, endDay);
    const range: DotDate[] = [];
    for (
      let current = new Date(year, startMonth - 1, startDay);
      current <= last;
      current = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1)
    ) {
      range.push(toDotDate(current));
    }
    return { title, column: 2, type: "school-holiday", range };
  });
}

export function create(year: number) {
  const directory = `${CONFIG_DIR}/flags-${year}`;
  fs.mkdirSync(directory, { recursive: true });
  const write = (prefix: string, flags: DotFlag[]) =>
    flags.forEach((flag, index) => {
      const number = `${index}`.padStart(2, "0");
      const file = `${directory}/${prefix}_${number}.flag.json`;
      fs.writeFileSync(file, JSON.stringify(flag, null, 2) + "\n");
    });
  write("bw_bank_holidays", bankHolidays(year));
  write("bw_holidays", schoolHolidays(year));
  console.log(`flags for ${year} written to ${directory}`);
}

if (require.main === module) {
  create(Number(process.argv[2]) || new Date().getFullYear() + 1);
}
