import fs, { readFileSync, writeFileSync } from "fs"
import { dema } from "indicatorts"
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {


    const period50 = dema(50, close);
    const period200 = dema(200, close);
    const data50: any = {};
    const data200: any = {};
    tsmp.forEach((t: any, i: number) => {
        data50[t] = period50[i];
        data200[t] = period200[i];
    });

    if (!fs.existsSync(`./data/${sym}/dema`)) fs.mkdirSync(`./data/${sym}/dema`,);
    writeFileSync(`./data/${sym}/dema/dema50.json`, JSON.stringify(data50));
    writeFileSync(`./data/${sym}/dema/dema200.json`, JSON.stringify(data200));
    return;
};