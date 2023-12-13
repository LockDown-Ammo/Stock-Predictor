import fs, { readFileSync, writeFileSync } from "fs";
import fetch from "node-fetch";
import ema from "./indicators/ema.js";
import rsi from "./indicators/rsi.js";
import macd from "./indicators/macd.js";
import bollingerbands from "./indicators/bollingerBands.js";
import dema from "./indicators/dema.js";
import accumulationDistribution from "./indicators/accumulationDistribution.js";
import onBalanceVolume from "./indicators/onBalanceVolume.js";
import volumeWeightedAveragePrice from "./indicators/volumeWeightedAveragePrice.js";
import supertrend from "./indicators/supertrend.js";
import express from "express";

const symbols: String[] = [
  "TATAMOTORS.NS",
  "TATASTEEL.NS",
  "ASIANPAINT.NS",
  "AXISBANK.NS",
  "BHARTIARTL.NS",
  "HDFCBANK.NS",
  "RELIANCE.NS",
  "INFY.NS",
  "TCS.NS",
  "LT.NS",
  "M&M.NS",
  "TATAMOTORS.NS",
  "SBIN.NS",
  "BAJAJ-AUTO.NS",
  "BAJFINANCE.NS",
  "MARUTI.NS",
  "ONGC.NS",
  "NTPC.NS",
  "TATASTEEL.NS",
  "JSWSTEEL.NS",
  "HCLTECH.NS",
  "HINDUNILVR.NS",
];

const rangeInterval = [
  ["1mo", "1h"],
  ["6y", "1d"],
];
const suffixKey: any = {
  m: 60000,
  h: 3600000,
  d: 86400000,
  wk: 604800000,
  mo: 2592000000,
  y: 31449600000,
};
//Debugging
console.log("Starting....");
const start = Date.now();

//Fetching Raw Data for all symbols and intervals.
for (const sym of symbols) {
  for (const [r, i] of rangeInterval) {
    //Checking rate of fetch
    if (fs.existsSync(`./data/${sym}/${r + i}.json`)) {
      const lastFetch = JSON.parse(
        readFileSync(`./data/${sym}/${r + i}.json`, "utf-8")
      ).lastFetch;
      if (Date.now() - lastFetch < suffixKey[i.replace(/[0-9]/g, "")]) continue;
    }

    fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=${i}&range=${r}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    )
      .then(async (res) => {
        let data: any = await res.json();
        if (data.chart.error != null) return console.log(data.chart.error);
        data = data.chart.result[0];
        let snapshot: SnapshotObject = {
          lastFetch: Date.now(),
          timezone: "IST",
          gmtOffset: 19800,
          previousClose: data.meta.previousClose,
          data: [],
        };
        //Making packets from fetched data
        for (const tsmp of data.timestamp) {
          const d: string = new Date(parseInt(tsmp) * 1000).toLocaleString();
          const i: number = data.timestamp.indexOf(parseInt(tsmp));
          const path = data.indicators.quote[0];
          let quote: QuoteObject = {};
          quote[d] = {
            open:
              path.open[i] == null && i >= 1 ? path.open[i - 1] : path.open[i],
            close:
              path.close[i] == null && i >= 1
                ? path.adjClose[i - 1]
                : path.close[i],
            high:
              path.high[i] == null && i >= 1 ? path.high[i - 1] : path.high[i],
            low: path.low[i] == null && i >= 1 ? path.low[i - 1] : path.low[i],
            volume:
              path.volume[i] == null && i >= 1
                ? path.volume[i - 1]
                : path.volume[i],
            adjClose:
              path.close[i] == null && i >= 1
                ? path.adjClose[i - 1]
                : path.close[i],
          };
          snapshot.data.push(quote);
        }

        //Databse Management
        if (!fs.existsSync(`./data/${sym}`)) fs.mkdirSync(`./data/${sym}/`);
        writeFileSync(`./data/${sym}/${r + i}.json`, JSON.stringify(snapshot));

        if (r == "6y" && i == "1d") indicatorCalculation(sym);
      })
      .catch((err) => {
        console.log(err);
      });
  }
}

function indicatorCalculation(sym: String): void {
  ema(sym, "6y1d");
  dema(sym, "6y1d");
  rsi(sym, "6y1d");
  macd(sym, "6y1d");
  bollingerbands(sym, "6y1d");
  accumulationDistribution(sym, "6y1d");
  onBalanceVolume(sym, "6y1d");
  volumeWeightedAveragePrice(sym, "6y1d");
  supertrend(sym, "6y1d");
}

const app = express();
app.get("/", (req: any, res: any) =>
  res.send("Kola, Your computer has a virus ~")
);
app.listen(3000, () => {
  console.log("Server listening on 3000"), routerRunner();
});
const symRouter = express.Router();
app.use("/", symRouter);
async function routerRunner() {
  let routers: any = {
    GET: [],
    POST: [],
    PATCH: [],
    PUT: [],
    DELETE: [],
    HEAD: [],
  };
  const routerFiles = fs.readdirSync("./routers/", { withFileTypes: true });
  for (const route of routerFiles) {
    const router = fs.readdirSync("./routers/" + route.name, {
      withFileTypes: true,
    });
    for (const file of router) {
      routers[route.name].push(
        await import(`../routers/${route.name}/${file.name.slice(0, -3)}.js`)
      );
    }
  }
  for (const route of routerFiles) {
    try {
      routers[route.name].forEach((r: any) => r.default(app, symRouter));
    } catch (e) {
      console.log(e);
    }
  }
}

//Debugging
console.log("Time Taken: " + (Date.now() - start));
console.log("...Stopping");

//Type Declarations
type QuoteObject = {
  [key: string]: {
    low: number;
    high: number;
    close: number;
    open: number;
    volume: number;
    adjClose: number;
  };
};
type SnapshotObject = {
  lastFetch: number;
  timezone: String;
  gmtOffset: Number;
  previousClose: Number;
  data: QuoteObject[];
};
const constantMaps = {
  symbols: symbols,
  rangeInterval: rangeInterval.map((v) => v.join("")),
  intervalConverter: suffixKey,
};

export { constantMaps };
