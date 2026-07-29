export default class DateParser {

    static parse(value: string): string {

        return `20${value.substring(0,2)}-${value.substring(2,4)}-${value.substring(4,6)}`;

    }

}