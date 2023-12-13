import fs, { readFileSync, writeFileSync } from "fs";
export default (sym, fileName) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v) => Object.keys(v)[0]);
    const close = data.data.map((v, i) => v[tsmp[i]].close);
    const volume = data.data.map((v, i) => v[tsmp[i]].volume);
    let dataOBV = [0];
    const packets = {};
    tsmp.forEach((t, i) => {
        if (i != 0) {
            if (close[i] > close[i - 1])
                dataOBV[i] = dataOBV[i - 1] + volume[i];
            if (close[i] == close[i - 1])
                dataOBV[i] = dataOBV[i - 1];
            if (close[i] < close[i - 1])
                dataOBV[i] = dataOBV[i - 1] - volume[i];
            packets[t] = dataOBV[i];
        }
    });
    if (!fs.existsSync(`./data/${sym}/OBV`))
        fs.mkdirSync(`./data/${sym}/OBV`);
    writeFileSync(`./data/${sym}/OBV/OBV.json`, JSON.stringify(packets));
    return;
};
//# sourceMappingURL=onBalanceVolume.js.map