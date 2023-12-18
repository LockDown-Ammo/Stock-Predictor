import fs, { readFileSync, writeFileSync } from "fs"
import { volumeWeightedAveragePrice } from "indicatorts";
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {

    const dataVWAP = volumeWeightedAveragePrice(14, close, volume);
    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        packets[t] = dataVWAP[i] 
    });

    if (!fs.existsSync(`./data/${sym}/VWAP`)) fs.mkdirSync(`./data/${sym}/VWAP`,);
    writeFileSync(`./data/${sym}/VWAP/VWAP.json`, JSON.stringify(packets));
    return;
};