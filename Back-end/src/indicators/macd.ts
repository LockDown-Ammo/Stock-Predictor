import fs, { readFileSync, writeFileSync } from "fs"
import { macd } from "indicatorts";

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const values = data.data.map((v: any, i: number) => v[tsmp[i]].close);

    const dataMacd = macd(values);
    const macdLinePackets: any = {};
    const signalLinePackets: any = {};
    tsmp.forEach((t: any, i: number) => {
        macdLinePackets[t] = dataMacd.macdLine[i];
        signalLinePackets[t] = dataMacd.signalLine[i]
    });

    if (!fs.existsSync(`./data/${sym}/macd/`)) fs.mkdirSync(`./data/${sym}/macd/`,);
    writeFileSync(`./data/${sym}/macd/macdLine.json`, JSON.stringify(macdLinePackets));
    writeFileSync(`./data/${sym}/macd/signalLine.json`, JSON.stringify(signalLinePackets));
    return;
};