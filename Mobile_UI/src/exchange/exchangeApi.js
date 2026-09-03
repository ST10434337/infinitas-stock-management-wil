import axios from "axios";

// Create an Axios instance
const api = axios.create({
    baseURL: "https://cdn.jsdelivr.net/npm/@fawazahmed0/",
    headers: {
        "Content-Type": "application/json",
    },
});

const apiVersion = "v1";

const formatDate = (d) => d.toISOString().split('T')[0];

export const getLatestExchangeRate = async (from) => {
    const today = new Date();
    const dateStr = formatDate(today);

    try {
        const url = `currency-api@${dateStr}/${apiVersion}/currencies/${from}.json`;
        return await api.get(url);
    } catch (error) {
        try {
            // Subtract 1 day properly using Date object
            const yesterday = new Date(today);
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = formatDate(yesterday);

            const url = `currency-api@${yesterdayStr}/${apiVersion}/currencies/${from}.json`;
            return await api.get(url);
        } catch (error) {
            const url = `currency-api@latest/${apiVersion}/currencies/${from}.json`;
            return await api.get(url);
        }
    }
};

export const getDatedExchangeRate = async (date, from) => {
    const url = `currency-api@${date}/${apiVersion}/currencies/${from}.json`;
    return await api.get(url);
};

export const currencies = [
  { currency: "US Dollar", code: "USD", flag: "🇺🇸" },
  { currency: "Euro", code: "EUR", flag: "🇪🇺" },
  { currency: "Great British Pound", code: "GBP", flag: "🇬🇧" },
  { currency: "Chinese Yuan", code: "CNY", flag: "🇨🇳" },
  { currency: "Japanese Yen", code: "JPY", flag: "🇯🇵" },
  { currency: "Swiss Franc", code: "CHF", flag: "🇨🇭" },
];