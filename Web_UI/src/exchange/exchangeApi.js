import axios from "axios";

// Create an Axios instance
const api = axios.create({
    baseURL: "https://cdn.jsdelivr.net/npm/@fawazahmed0/",
    headers: {
        "Content-Type": "application/json",
    },
});
const apiVersion = "v1";

// {date}/{apiVersion}/{endpoint}
// Function to get exchange rates


const toApiDate = (date) => date.toISOString().split('T')[0];

// Today's rates may not be published yet, so try today, then yesterday, then "latest".
// Falls back on any error; if every attempt fails, the last error is thrown.
export const getLatestExchangeRate = async (from) =>
{
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setUTCDate(today.getUTCDate() - 1);

    let lastError;
    for (const version of [toApiDate(today), toApiDate(yesterday), 'latest']) {
        try {
            return await api.get(`currency-api@${version}/${apiVersion}/currencies/${from}.json`);
        } catch (error) {
            lastError = error;
        }
    }
    throw lastError;
}

export const getDatedExchangeRate = async (date,from) =>
{
    const url = `currency-api@${date}/${apiVersion}/currencies/${from}.json`;

    return await api.get(url);
}

export const currencies = [
  { currency: "US Dollar", code: "USD",flag: "🇺🇸" },
  { currency: "Euro", code: "EUR",flag: "🇪🇺" },
  { currency: "Great British Pound", code: "GBP",flag: "GB" },
  { currency: "Chinese Yuan", code: "CNY",flag: "CN"},
  { currency: "Japanese Yen", code: "JPY",flag: "JP" },
  { currency: "Swiss Franc", code: "CHF",flag: "CH"},
];