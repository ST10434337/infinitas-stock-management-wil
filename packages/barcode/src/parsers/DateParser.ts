
export default class DateParser {
  /**
   * Helper function to get days in a given month of a given year.
   */
  private static getDaysInMonth(year: number, month: number): number {
    // month is 1-indexed (1 = Jan, 12 = Dec)
    return new Date(year, month, 0).getDate();
  }

  /**
   * Validates if a raw 6-digit GS1 date string (YYMMDD) is structurally valid.
   */
  static isValid(value: string, currentDate = new Date()): boolean {
    if (typeof value !== "string" || !/^\d{6}$/.test(value)) {
      return false;
    }

    const yy = Number(value.substring(0, 2));
    const mm = Number(value.substring(2, 4));
    let dd = Number(value.substring(4, 6));

    if (mm < 1 || mm > 12) {
      return false;
    }

    const currentYear = currentDate.getFullYear();
    const currentYY = currentYear % 100;
    const currentCentury = Math.floor(currentYear / 100) * 100;

    let fullYear: number;
    if (yy - currentYY > 50) {
      fullYear = currentCentury - 100 + yy;
    } else {
      fullYear = currentCentury + yy;
    }

    const daysInMonth = DateParser.getDaysInMonth(fullYear, mm);

    if (dd === 0) {
      // DD = 00 is valid (represents last day of month)
      return true;
    }

    if (dd < 1 || dd > daysInMonth) {
      return false;
    }

    return true;
  }

  static parse(value: string, currentDate?: Date): string;
  static parse(value: string, asDate: true, currentDate?: Date): Date;
  static parse(value: string, asDateOrCurrentDate?: boolean | Date, currentDateParam?: Date): string | Date {
    let asDate = false;
    let currentDate = new Date();

    if (typeof asDateOrCurrentDate === "boolean") {
      asDate = asDateOrCurrentDate;
      if (currentDateParam) {
        currentDate = currentDateParam;
      }
    } else if (asDateOrCurrentDate instanceof Date) {
      currentDate = asDateOrCurrentDate;
    }

    if (!DateParser.isValid(value, currentDate)) {
      throw new Error(`Invalid GS1 date string '${value}'. Expected YYMMDD format.`);
    }

    const yy = Number(value.substring(0, 2));
    const mm = Number(value.substring(2, 4));
    let dd = Number(value.substring(4, 6));

    const currentYear = currentDate.getFullYear();
    const currentYY = currentYear % 100;
    const currentCentury = Math.floor(currentYear / 100) * 100;

    let fullYear: number;
    if (yy - currentYY > 50) {
      fullYear = currentCentury - 100 + yy;
    } else {
      fullYear = currentCentury + yy;
    }

    if (dd === 0) {
      dd = DateParser.getDaysInMonth(fullYear, mm);
    }

    if (asDate) {
      return new Date(fullYear, mm - 1, dd);
    }

    return `${fullYear}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  }
}
