import fs, { readFileSync, writeFileSync } from "fs"
import { accumulationDistribution } from "indicatorts";
import { ohlc } from "../interface/Packets.js";
import { Symbol } from "../interface/constants.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {

    const dataAD: number[] = []
    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        let mfm = ((close[i] - low[i]) - (high[i] - close[i]))/(high[i] - low[i]);
        if(close[i] == close[i-1]) mfm = 0
        const mfv = mfm * volume[i]
        dataAD[i] = mfv;
        if(i > 0) dataAD[i] += dataAD[i-1]
        packets[t] = dataAD[i] 
    });

    if (!fs.existsSync(`./data/${sym}/AD`)) fs.mkdirSync(`./data/${sym}/` + id,);
    writeFileSync(`./data/${sym}/${id}/AD.json`, JSON.stringify(packets));
    return;
};