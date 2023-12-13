import fs, { readFileSync, writeFileSync } from "fs";
import { macd } from "indicatorts";
export default (sym, fileName) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v) => Object.keys(v)[0]);
    const values = data.data.map((v, i) => v[tsmp[i]].close);
    const dataMacd = macd(values);
    const macdLinePackets = {};
    const signalLinePackets = {};
    tsmp.forEach((t, i) => {
        macdLinePackets[t] = dataMacd.macdLine[i];
        signalLinePackets[t] = dataMacd.signalLine[i];
    });
    if (!fs.existsSync(`./data/${sym}/macd/`))
        fs.mkdirSync(`./data/${sym}/macd/`);
    writeFileSync(`./data/${sym}/macd/macdLine.json`, JSON.stringify(macdLinePackets));
    writeFileSync(`./data/${sym}/macd/signalLine.json`, JSON.stringify(signalLinePackets));
    return;
};
//# sourceMappingURL=macd.js.map