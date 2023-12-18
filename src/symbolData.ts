import fetch from "node-fetch";
import { rangeInterval, suffixKey, symbols } from "../utils/constants.js";
import { OHLCVpacket, SymbolPacket } from "./interface/Packets.js";
import { checkPath, readData, writeData } from "../utils/fileSystems.js";
import { readFileSync } from "fs";
import ApiError from "./classes/base/ApiError.js";
import { Symbol, rngeIntValues } from "./interface/constants.js";
import stocks from "../index.js";

export default async function fetchSymbolData(sym: Symbol, [r, i]: rngeIntValues) {
    
  try {
    if (checkPath(`./data/${sym}/${r + i}.json`)) {
      const storedData = stocks.get(sym)?.lastFetch ?? 0;
      if (Date.now() - storedData < suffixKey[i.replace(/[0-9]/g, "")])
        throw new ApiError(
          1013,
          "RATE_LIMIT",
          "Too many requests received. Try again in " +
            (Date.now() - storedData),
          429
        );
        
      const fileData = JSON.parse(
        readData("./data/" + sym + "/" + r + i + ".json", "utf8")
      );
      const symData: SymbolPacket = {
        lastFetch: fileData.lastFetch,
        timezone: fileData.timezone,
        gmtOffset: fileData.gmtOffset,
        previousClose: fileData.previousClose,
        data: fileData.data
      };
      return symData;
    }

    let data: any = await (
      await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=${i}&range=${r}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
    ).json();

    if (data.chart.error != null)
      throw new ApiError(
        1003,
        "FETCH_FAIL",
        data.chart.error.code,
        500,
        data.chart.error
      );
    data = data.chart.result[0];
    let symbolPacket: SymbolPacket = {
      lastFetch: Date.now(),
      timezone: "IST",
      gmtOffset: 19800,
      previousClose: data.meta.previousClose,
      data: [],
    };

    for (const tsmp of data.timestamp) {
      const d: string = new Date(parseInt(tsmp) * 1000).toLocaleString();
      const i: number = data.timestamp.indexOf(parseInt(tsmp));
      const path = data.indicators.quote[0];

      let packet: OHLCVpacket = {};
      packet[d] = {
        open: path.open[i] == null && i >= 1 ? path.open[i - 1] : path.open[i],
        close:
          path.close[i] == null && i >= 1 ? path.close[i - 1] : path.close[i],
        high: path.high[i] == null && i >= 1 ? path.high[i - 1] : path.high[i],
        low: path.low[i] == null && i >= 1 ? path.low[i - 1] : path.low[i],
        volume:
          path.volume[i] == null && i >= 1
            ? path.volume[i - 1]
            : path.volume[i],
      };
      symbolPacket.data.push(packet);
    }

    writeData("./data/" + sym, r + i + ".json", JSON.stringify(symbolPacket));
    return symbolPacket;
  } catch (error) {
    console.error(error);
    return error;
  }
}
