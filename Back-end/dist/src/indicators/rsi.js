import fs, { readFileSync, writeFileSync } from "fs";
import { rsi } from "indicatorts";
export default (sym, fileName) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v) => Object.keys(v)[0]);
    const values = data.data.map((v, i) => v[tsmp[i]].close);
    const dataRsi = rsi(values);
    const packets = {};
    tsmp.forEach((t, i) => {
        packets[t] = dataRsi[i];
    });
    if (!fs.existsSync(`./data/${sym}/rsi`))
        fs.mkdirSync(`./data/${sym}/rsi`);
    writeFileSync(`./data/${sym}/rsi/rsi.json`, JSON.stringify(packets));
    return;
};
//# sourceMappingURL=rsi.js.map