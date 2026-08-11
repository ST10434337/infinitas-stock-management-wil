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


export const getLatestExchangeRate = async (from) =>
{
    const date = new Date().toISOString().split('T')[0];
    try{
    const url = `currency-api@${date}/${apiVersion}/currencies/${from}.json`;

    return await api.get(url);
    }catch(error){
        try{
            date.setDate(date.getDate() -1);
            const url = `currency-api@${date}/${apiVersion}/currencies/${from}.json`;

            return await api.get(url);
        }catch(error){
            const url = `currency-api@latest/${apiVersion}/currencies/${from}.json`;

            return await api.get(url);
        }   
    }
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