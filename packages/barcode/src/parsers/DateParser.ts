export default class DateParser {

    static parse(value: string): string;
    static parse(value: string, asDate: true): Date;

    static parse(value: string, asDate = false): string | Date {

        const year = 2000 + Number(value.substring(0, 2));
        const month = Number(value.substring(2, 4));
        const day = Number(value.substring(4, 6));

        if (asDate) {
            return new Date(year, month - 1, day);
        }

        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    }

}