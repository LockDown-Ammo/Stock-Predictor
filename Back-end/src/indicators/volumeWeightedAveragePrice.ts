import fs, { readFileSync, writeFileSync } from "fs"
import { volumeWeightedAveragePrice } from "indicatorts";

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const close = data.data.map((v: any, i: number) => v[tsmp[i]].close);
    const volume = data.data.map((v: any, i: number) => v[tsmp[i]].volume);


    const dataVWAP = volumeWeightedAveragePrice(14, close, volume);
    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        packets[t] = dataVWAP[i] 
    });

    if (!fs.existsSync(`./data/${sym}/VWAP`)) fs.mkdirSync(`./data/${sym}/VWAP`,);
    writeFileSync(`./data/${sym}/VWAP/VWAP.json`, JSON.stringify(packets));
    return;
};