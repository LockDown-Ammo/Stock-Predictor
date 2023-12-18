import fs, { readFileSync, writeFileSync } from "fs"
import { Symbol } from "../interface/constants.js";
import { macd } from "indicatorts";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {


    const dataMacd = macd(close);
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