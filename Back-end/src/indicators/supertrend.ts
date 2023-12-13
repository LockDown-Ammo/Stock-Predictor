import fs, { readFileSync, writeFileSync } from "fs"
import { atr } from "indicatorts";
const MULTPLIER: number = 3

export default (sym: String, fileName: String) => {
    const data = JSON.parse(readFileSync(`./data/${sym}/${fileName}.json`, 'utf-8'));
    const tsmp = data.data.map((v: any) => Object.keys(v)[0]);
    const close = data.data.map((v: any, i: number) => v[tsmp[i]].close);
    const high = data.data.map((v: any, i: number) => v[tsmp[i]].high);
    const low = data.data.map((v: any, i: number) => v[tsmp[i]].low);
    const volume = data.data.map((v: any, i: number) => v[tsmp[i]].volume);


    const dataATR = atr(7, high, low, close)
    const dataSupertrend: number[] = [];
    const packets: any = {};
    const atrPackets: any = {};
    const trPackets: any = {};
    tsmp.forEach((t: any, i: number) => {
        const upperBand = close[i-1] + (MULTPLIER*dataATR.atrLine[i])
        const lowerBand = close[i-1] - (MULTPLIER*dataATR.atrLine[i])

        if (close[i-1] > dataSupertrend[i-1]){
            if (close[i] <= upperBand) dataSupertrend.push(upperBand);
            else dataSupertrend.push(close[i-1]);
        }else {
            if(close[i] >= lowerBand) dataSupertrend.push(lowerBand);
            else dataSupertrend.push(close[i-1]);
        }
        
        if(close[i] > Math.abs(dataSupertrend[i-1])) dataSupertrend[i] = -1*dataSupertrend[i]
        packets[t] = dataSupertrend[i]
        atrPackets[t] = dataATR.atrLine[i]
        trPackets[t] = dataATR.trLine[i];
    });

    if (!fs.existsSync(`./data/${sym}/supertrend`)) fs.mkdirSync(`./data/${sym}/supertrend`,);
    if (!fs.existsSync(`./data/${sym}/ATR`)) fs.mkdirSync(`./data/${sym}/ATR`,);
    writeFileSync(`./data/${sym}/supertrend/supertrend.json`, JSON.stringify(packets));
    writeFileSync(`./data/${sym}/ATR/tr.json`, JSON.stringify(trPackets));
    writeFileSync(`./data/${sym}/ATR/atr.json`, JSON.stringify(atrPackets));
    return;
};