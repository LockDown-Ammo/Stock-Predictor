import fs, { readFileSync, writeFileSync } from "fs";
import { ema } from "indicatorts";

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const values = data.data.map((v: any, i: number) => v[tsmp[i]].close);
    const period50 = ema(50, values);
    const period200 = ema(200, values);
    const data50: any = {};
    const data200: any = {};
    const goldenCrossover: any = {};
    goldenCrossover["dateRange"] = [];
    tsmp.forEach((t: any, i: number) => {

        if (period200[i] - period50[i] == 0)
            goldenCrossover["dateRange"].push(t);
        else if ((period200[i] - period50[i]) * (period200[i - 1] - period50[i - 1]) < -0.1)
            goldenCrossover["dateRange"].push(t);

        data50[t] = period50[i];
        data200[t] = period200[i];
    });

    if (!fs.existsSync(`./data/${sym}/ema`)) fs.mkdirSync(`./data/${sym}/ema`);
    writeFileSync(`./data/${sym}/ema/ema50.json`, JSON.stringify(data50));
    writeFileSync(`./data/${sym}/ema/ema200.json`, JSON.stringify(data200));
    writeFileSync(`./data/${sym}/ema/goldenCrossover.json`, JSON.stringify(goldenCrossover));
    return;
};