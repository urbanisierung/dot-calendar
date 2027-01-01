import { DotFlag } from "../dot-calendar/DotCalendarProperties.type";

export interface Birthday {
  name: string;
  /** Age (or number of years) reached this year, when the birth year is known. */
  age?: number;
  family: boolean;
}

export interface Day {
  month: number;
  day: number;
  /** 0 = Sunday ... 6 = Saturday */
  dow: number;
  weekend: boolean;
  bankHoliday?: string;
  bankHolidayShort?: string;
  schoolHoliday?: string;
  birthdays: Birthday[];
}

/** A run of consecutive school-free days with the same name. */
export interface Break {
  name: string;
  days: Day[];
}

export interface Year {
  year: number;
  days: Day[];
  months: Day[][];
  breaks: Break[];
}

export function buildYear(year: number, flags: DotFlag[] = []): Year {
  const days: Day[] = [];
  const months: Day[][] = [];
  for (let month = 1; month <= 12; month++) {
    const length = new Date(year, month, 0).getDate();
    const current: Day[] = [];
    for (let day = 1; day <= length; day++) {
      const dow = new Date(year, month - 1, day).getDay();
      current.push({
        month,
        day,
        dow,
        weekend: dow === 0 || dow === 6,
        birthdays: [],
      });
    }
    months.push(current);
    days.push(...current);
  }

  for (const flag of flags) {
    for (const { month, day } of flag.range) {
      const target = months[month - 1] && months[month - 1][day - 1];
      if (!target) {
        // e.g. a birthday on February 29th in a common year
        console.warn(`skipping ${flag.title}: no ${day}.${month}. in ${year}`);
        continue;
      }
      if (flag.type === "bank-holiday") {
        target.bankHoliday = flag.title;
        target.bankHolidayShort = flag.short || flag.title;
      } else if (flag.type === "school-holiday") {
        target.schoolHoliday = flag.title;
      } else if (flag.type === "birthday" || flag.type === "birthday2") {
        target.birthdays.push({
          name: flag.name || flag.title,
          age: flag.since ? year - flag.since : undefined,
          family: flag.type === "birthday",
        });
      }
    }
  }

  const breaks: Break[] = [];
  let open: Break | undefined;
  for (const day of days) {
    if (!day.schoolHoliday) {
      open = undefined;
    } else if (open && open.name === day.schoolHoliday) {
      open.days.push(day);
    } else {
      open = { name: day.schoolHoliday, days: [day] };
      breaks.push(open);
    }
  }

  return { year, days, months, breaks };
}

/** Whether a design writes a name next to this day. */
export function hasLabel(day?: Day): boolean {
  return !!day && (!!day.bankHoliday || day.birthdays.length > 0);
}

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export function formatDay(day: Day): string {
  return `${pad(day.day)}.${pad(day.month)}.`;
}

export function formatBreak(b: Break): string {
  const first = formatDay(b.days[0]);
  const last = formatDay(b.days[b.days.length - 1]);
  return first === last ? first : `${first} – ${last}`;
}
