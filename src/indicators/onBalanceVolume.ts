import fs, { readFileSync, writeFileSync } from "fs"
import { onBalanceVolume } from "indicatorts";
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {


    let dataOBV: number[] = [0];

    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        if (i != 0) {
            if( close[i] > close[i-1]) dataOBV[i] = dataOBV[i-1] + volume[i];
            if( close[i] == close[i-1]) dataOBV[i] = dataOBV[i-1];
            if( close[i] < close[i-1]) dataOBV[i] = dataOBV[i-1] - volume[i]
            packets[t] = dataOBV[i]
        }
    });

    if (!fs.existsSync(`./data/${sym}/OBV`)) fs.mkdirSync(`./data/${sym}/OBV`,);
    writeFileSync(`./data/${sym}/OBV/OBV.json`, JSON.stringify(packets));
    return;
};