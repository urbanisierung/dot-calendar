import { bankHolidays, easterSunday, schoolHolidays } from "../utils/config-creator";
import { buildYear, formatBreak } from "./model";
import { spiral } from "./spirale";

const iso = (r: { month: number; day: number }) => `${r.month}-${r.day}`;

describe("holidays in Baden-Württemberg", () => {
  it("computes Easter", () => {
    expect(easterSunday(2025)).toEqual(new Date(2025, 3, 20));
    expect(easterSunday(2027)).toEqual(new Date(2027, 2, 28));
    expect(easterSunday(2038)).toEqual(new Date(2038, 3, 25));
  });

  it("lists the public holidays of 2027", () => {
    expect(bankHolidays(2027).map((f) => iso(f.range[0]))).toEqual([
      "1-1", "1-6", "3-26", "3-29", "5-1", "5-6", "5-17", "5-27", "10-3", "11-1", "12-25", "12-26",
    ]);
  });

  it("expands breaks across months and the change to summer time", () => {
    const breaks = schoolHolidays(2027);
    const find = (title: string) => breaks.find((b) => b.title === title).range;
    expect(find("Osterferien")).toHaveLength(10);
    expect(find("Sommerferien")).toHaveLength(45);
  });
});

describe("year model", () => {
  const birthday = {
    title: "M", name: "Mila", since: 2018, column: 1, type: "birthday2", range: [{ month: 12, day: 25 }],
  };
  const leapDay = { ...birthday, name: "Leo", range: [{ month: 2, day: 29 }] };

  it("merges all flags of a day and skips dates the year does not have", () => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const year = buildYear(2027, [...bankHolidays(2027), ...schoolHolidays(2027), birthday, leapDay]);
    expect(year.days).toHaveLength(365);
    const christmas = year.months[11][24];
    expect(christmas.dow).toBe(6);
    expect(christmas.bankHoliday).toBe("1. Weihnachtsfeiertag");
    expect(christmas.schoolHoliday).toBe("Weihnachtsferien");
    expect(christmas.birthdays).toEqual([{ name: "Mila", age: 9, family: false }]);
    expect(year.breaks).toHaveLength(9);
    expect(formatBreak(year.breaks[6])).toBe("29.07. – 11.09.");
  });
});

it("keeps the dots of the spiral apart", () => {
  const { at, pitch } = spiral(365, 1640, 300);
  let min = Infinity;
  at.forEach((a, i) =>
    at.slice(i + 1).forEach((b) => (min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y))))
  );
  expect(min).toBeGreaterThan(pitch * 0.9);
});
