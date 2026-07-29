import DateParser from "../parsers/DateParser";
import { ApplicationIdentifier } from "../types";

export const APPLICATION_IDENTIFIERS: Record<string, ApplicationIdentifier> = {

    "01": {
        field: "gtin",
        length: 14
    },

    "10": {
        field: "lot",
        variable: true
    },

    "11": {
        field: "manufactureDate",
        length: 6,
        formatter: DateParser.parse
    },

    "15": {
        field: "bestBefore",
        length: 6,
        formatter: DateParser.parse
    },

    "17": {
        field: "expiry",
        length: 6,
        formatter: DateParser.parse
    },

    "20": {
        field: "variant",
        length: 2
    },

    "21": {
        field: "serial",
        variable: true
    },

    "22": {
        field: "variant",
        variable: true
    },

    "240": {
        field: "manufacturerReference",
        variable: true
    }

};