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
export const getExchangeRate = async (from) => {
    return await api.get(`/latest/${from}`);
};

export const getLatestExchangeRate = async (from) =>
{
    const url = `currency-api@latest/${apiVersion}/currencies/${from}.json`;

    return await api.get(url);
}

export const getDatedExchangeRate = async (date,from) =>
{
    const url = `currency-api@${date}/${apiVersion}/currencies/${from}.json`;

    return await api.get(url);
}

export const currencies = [
  { currency: "US Dollar", code: "USD" },
  { currency: "Euro", code: "EUR" },
  { currency: "Great British Pound", code: "GBP" },
  { currency: "Chinese Yuan", code: "CNY"},
  { currency: "Japanese Yen", code: "JPY" },
  { currency: "Swiss Franc", code: "CHF"},
];