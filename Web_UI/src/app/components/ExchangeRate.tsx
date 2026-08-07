import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, RefreshCw, ArrowRightLeft } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

import { getLatestExchangeRate, getDatedExchangeRate, currencies } from "../../exchange/exchangeApi";

interface ExchangeRate {
  currency: string;
  code: string;
  zarRate: number;
  change: number;
  changeAmt: number;
  lastUpdated: string;
  flag: string;
}

interface Rate {
  id: number;
  currency: string;
  code: string;
  change: number;
  changeAmt: number;
  date: string;
  rate: number;
  trend: string;
  color: string;
  flag: string;
  sevenDayAvg: number;
  oldRate: number;
}
interface usdZarHistory{
  date:string;
  rate:number;
}

const usdZarHistory = [
  { date: "10 Jun", rate: 18.10 },
  { date: "11 Jun", rate: 18.28 },
  { date: "12 Jun", rate: 18.15 },
  { date: "13 Jun", rate: 18.41 },
  { date: "14 Jun", rate: 18.38 },
  { date: "15 Jun", rate: 18.52 },
];

// Get Info for Conversion rates
const getInfo = async (from : string) => {
  const response = await getLatestExchangeRate(from.toLowerCase());

  const rate = response.data[from.toLowerCase()].zar ?? 0;
  const date = response.data.date;

  // Previous Days Date
  const temp = new Date(date);
  temp.setDate(temp.getDate() - 1);
  const prevDate = temp.toISOString().split("T")[0];

  // Previous Days Rates
  const oldRateRespose = await getDatedExchangeRate(prevDate,from.toLowerCase());
  const oldRate = oldRateRespose.data[from.toLowerCase()].zar ?? 0;

  const changeAmt = rate - oldRate;
  const change = ((rate - oldRate)/oldRate) * 100;

  // Trend and Color 
  let color;
  let trend;
  
  switch (true){
    case rate > oldRate:
      color = "#D32F2F";
      trend = "Up";
      break;
    case rate < oldRate:
      color = "#4CAF50";
      trend = "Down";
      break;
    case rate === oldRate:
      color = "#42A5F5";
      trend = "Stable";
      break;
    default: 
      color = "#FF9800";
      trend = "Error";
  }

  let sevenDayAvg = await get7DayHistory(from);

 return {rate, date, color, trend, changeAmt,change,sevenDayAvg,oldRate};
}

// Last 6 Days for chart
const getUsdZarHistory = async () => {
  const history = await Promise.all(
    Array.from({ length: 6 }, async (_, index) => {
      const d = new Date();

      // 5 days ago -> today
      d.setDate(d.getDate() - (5 - index));

      const apiDate = d.toISOString().split("T")[0];

      const response = await getDatedExchangeRate(apiDate, "usd");

      return {
        date: d.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
        }),
        rate: response.data.usd.zar,
      };
    })
  );

  return history;
}

// Average exchange rate over the last 7 days
const get7DayHistory = async (from: string) => {
  from = from.toLowerCase();

  const rates = await Promise.all(
    Array.from({ length: 7 }, async (_, index) => {
      const d = new Date();

      // 6 days ago -> today
      d.setDate(d.getDate() - (6 - index));

      const apiDate = d.toISOString().split("T")[0];

      const response = await getDatedExchangeRate(apiDate, from);

      return response.data[from].zar;
    })
  );

  const total = rates.reduce((sum, rate) => sum + rate, 0);
  const average = total / rates.length;

  return average;
};

export default function ExchangeRate() {
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("ZAR");
  const [amount, setAmount] = useState("10000");  

  const getRate = (from: string, to: string): number => {
    if (from === "ZAR" && to !== "ZAR") {
      const r = rates.find((r) => r.code === to);
      return r ? 1 / r.rate : 1;
    }
    if (from !== "ZAR" && to === "ZAR") {
      const r = rates.find((r) => r.code === from);
      return r ? r.rate : 1;
    }
    const fromRate = rates.find((r) => r.code === from)?.rate || 1;
    const toRate = rates.find((r) => r.code === to)?.rate || 1;
    return fromRate / toRate;
  };

  // Added

  const [usdZarHistory, setUsdZarHistory] = useState<usdZarHistory[]>([]);

  useEffect(() => {
    async function loadHistory() {
      const history = await getUsdZarHistory();
      setUsdZarHistory(history);
    }

    loadHistory();
  }, []);
  const [rates, setRates] = useState<Rate[]>([]);

  const histRate = usdZarHistory.map(item => item.rate);

  const highestRate = Math.max(...histRate) + 0.5;
  const lowestRate = Math.min(...histRate) - 0.5;

  useEffect(() => {
    async function loadRates(){
      const data = await Promise.all(
        currencies.map(async (item, index) =>{
          const info = await getInfo(item.code);

          return {
            id: index + 1,
            currency: item.currency,
            code: item.code,
            change: info.change,
            changeAmt: info.changeAmt,
            date: info.date,
            rate: info.rate,
            trend: info.trend,
            color: info.color,
            flag:item.flag,
            sevenDayAvg: info.sevenDayAvg,
            oldRate: info.oldRate,
          };
        })
      );

console.log(data);
      setRates(data);
    }

    loadRates();
  },[]);

console.log(rates);

  const [convertedAmount, setConvertedAmount] = useState(0);

  useEffect(() => {
    async function findAmount() {
      const response = await getLatestExchangeRate(fromCurrency.toLowerCase());
      const rate = response.data[fromCurrency.toLowerCase()][toCurrency.toLowerCase()];

      setConvertedAmount(parseFloat(amount)*rate);
    }

    findAmount();
  }, [amount, fromCurrency, toCurrency]);


  const allCurrencies = [{ code: "ZAR", currency: "South African Rand", flag: "🇿🇦" }, ...rates];

  return (
    <div className="p-6 space-y-5" style={{ background: "var(--ih-bg)" }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Exchange Rate Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Live rates vs ZAR — critical for import procurement pricing
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
          <RefreshCw size={12} className="text-emerald-500" />
          {/* <span>Updated: {new Date(rates[0].date).toLocaleString("en-ZA")}</span> */}
          <span>
            Updated:{" "}
            {rates.length
              ? new Date(rates[0].date).toLocaleString("en-ZA")
              : "Loading..."}
          </span>
        </div>
      </div>

      {/* Context Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-sm text-blue-900 font-medium mb-0.5">South African Rand (ZAR) — Base Currency</p>
        <p className="text-xs text-blue-700">
          Infinitas Health procures medical equipment internationally. Exchange rates directly impact procurement costs and ZAR pricing to hospitals. Monitor USD, EUR, GBP and CNY closely.
        </p>
      </div>

      {/* Rate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rates.map((rate) => (
          
          <div key={rate.code} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-sm transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{rate.flag}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{rate.currency}</p>
                  <p className="text-xs text-slate-400">{rate.code}</p>
                </div>
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${rate.change >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
                {rate.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                {rate.change >= 0 ? "+" : ""}{rate.change.toFixed(2)}%
              </div>
            </div>
            <div className="mb-2">
              <p className="text-2xl font-bold text-slate-900">R {rate.rate.toFixed(4)}</p>
              <p className="text-xs text-slate-500 mt-0.5">per 1 {rate.code}</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              {rate.change >= 0 ? <TrendingUp size={12} className="text-emerald-600" /> : <TrendingDown size={12} className="text-red-600" />}
              <span className={rate.change >= 0 ? "text-emerald-600" : "text-red-600"}>
                {rate.changeAmt >= 0 ? "+" : ""}{rate.changeAmt.toFixed(4)} ZAR vs yesterday
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Converter Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* USD/ZAR Trend */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900">USD/ZAR — 6-Day Trend</h3>
            <p className="text-xs text-slate-500 mt-0.5">US Dollar to South African Rand exchange rate</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={usdZarHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[lowestRate, highestRate]} tickFormatter={(value) => value.toFixed(2)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip
                formatter={(v: number) => [`R ${v.toFixed(4)}`, "USD/ZAR"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "12px" }}
              />
              <Line type="monotone" dataKey="rate" stroke="#1a56a4" strokeWidth={2.5} dot={{ fill: "#1a56a4", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Currency Converter */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <ArrowRightLeft size={16} className="text-slate-400" />
            <h3 className="text-sm font-semibold text-slate-900">Currency Converter</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Amount</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-900 bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">From</label>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
              >
                {allCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.currency}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">To</label>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 text-slate-700 bg-slate-50"
              >
                {allCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.currency}</option>
                ))}
              </select>
            </div>
            <div className="p-4 rounded-xl text-center" style={{ background: "var(--ih-bg)" }}>
              <p className="text-xs text-slate-500 mb-1">Converted Amount</p>
              <p className="text-2xl font-bold text-slate-900">
                {toCurrency === "ZAR" ? "R " : ""}{convertedAmount.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {toCurrency}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Rate: 1 {fromCurrency} = {getRate(fromCurrency, toCurrency).toFixed(4)} {toCurrency}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Rate History Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Current Rates vs ZAR</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Currency</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Current (ZAR)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Yesterday</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">7-Day Avg</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Procurement Impact</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rates.map((rate) => {
                // const yesterday = rate.rate * (1 - rate.change / 100);
                const yesterday = rate.oldRate;
                const sevenDay = rate.sevenDayAvg ?? 0;
                const impact = rate.rate > sevenDay ? "↑ Higher cost" : "↓ Lower cost";
                return (
                  <tr key={rate.code} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span>{rate.flag}</span>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{rate.currency}</p>
                          <p className="text-xs text-slate-400">{rate.code}/ZAR</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">R {rate.rate.toFixed(4)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">R {yesterday.toFixed(4)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">R {sevenDay.toFixed(4)}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-medium ${impact.startsWith("↑") ? "text-red-600" : "text-emerald-600"}`}>
                        {impact}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`flex items-center gap-1 text-xs font-semibold ${rate.change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {rate.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {rate.change >= 0 ? "+" : ""}{rate.change.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
