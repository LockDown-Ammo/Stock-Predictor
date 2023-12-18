import fs, { readFileSync, writeFileSync } from "fs"
import { rsi, customRsi } from "indicatorts"
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {


    const dataRsi = rsi(close)
    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        packets[t] = dataRsi[i] 
    });

    if (!fs.existsSync(`./data/${sym}/rsi`)) fs.mkdirSync(`./data/${sym}/rsi`,);
    writeFileSync(`./data/${sym}/rsi/rsi.json`, JSON.stringify(packets));
    return;
};