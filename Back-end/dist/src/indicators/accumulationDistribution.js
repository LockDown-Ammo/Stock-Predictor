import fs, { readFileSync, writeFileSync } from "fs";
export default (sym, fileName) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v) => Object.keys(v)[0]);
    const close = data.data.map((v, i) => v[tsmp[i]].close);
    const high = data.data.map((v, i) => v[tsmp[i]].high);
    const low = data.data.map((v, i) => v[tsmp[i]].low);
    const volume = data.data.map((v, i) => v[tsmp[i]].volume);
    const dataAD = [];
    const packets = {};
    tsmp.forEach((t, i) => {
        let mfm = ((close[i] - low[i]) - (high[i] - close[i])) / (high[i] - low[i]);
        if (close[i] == close[i - 1])
            mfm = 0;
        const mfv = mfm * volume[i];
        dataAD[i] = mfv;
        if (i > 0)
            dataAD[i] += dataAD[i - 1];
        packets[t] = dataAD[i];
    });
    if (!fs.existsSync(`./data/${sym}/AD`))
        fs.mkdirSync(`./data/${sym}/AD`);
    writeFileSync(`./data/${sym}/AD/AD.json`, JSON.stringify(packets));
    return;
};
//# sourceMappingURL=accumulationDistribution.js.map