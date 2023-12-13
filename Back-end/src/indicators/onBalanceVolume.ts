import fs, { readFileSync, writeFileSync } from "fs"
import { onBalanceVolume } from "indicatorts";

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const close = data.data.map((v: any, i: number) => v[tsmp[i]].close);
    const volume = data.data.map((v: any, i: number) => v[tsmp[i]].volume);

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