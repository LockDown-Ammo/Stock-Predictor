import fs, { readFileSync, writeFileSync } from "fs";
import { dema } from "indicatorts";
export default (sym, fileName) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v) => Object.keys(v)[0]);
    const values = data.data.map((v, i) => v[tsmp[i]].close);
    const period50 = dema(50, values);
    const period200 = dema(200, values);
    const data50 = {};
    const data200 = {};
    tsmp.forEach((t, i) => {
        data50[t] = period50[i];
        data200[t] = period200[i];
    });
    if (!fs.existsSync(`./data/${sym}/dema`))
        fs.mkdirSync(`./data/${sym}/dema`);
    writeFileSync(`./data/${sym}/dema/dema50.json`, JSON.stringify(data50));
    writeFileSync(`./data/${sym}/dema/dema200.json`, JSON.stringify(data200));
    return;
};
//# sourceMappingURL=dema.js.map