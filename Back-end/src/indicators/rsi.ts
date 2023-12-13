import fs, { readFileSync, writeFileSync } from "fs"
import { rsi, customRsi } from "indicatorts"

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const values = data.data.map((v: any, i: number) => v[tsmp[i]].close);

    const dataRsi = rsi(values)
    const packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        packets[t] = dataRsi[i] 
    });

    if (!fs.existsSync(`./data/${sym}/rsi`)) fs.mkdirSync(`./data/${sym}/rsi`,);
    writeFileSync(`./data/${sym}/rsi/rsi.json`, JSON.stringify(packets));
    return;
};