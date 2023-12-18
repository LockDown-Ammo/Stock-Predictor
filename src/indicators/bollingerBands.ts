import fs, { readFileSync, write, writeFileSync } from "fs"
import { bollingerBands, bollingerBandsWidth } from "indicatorts";
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {


    const dataBB = bollingerBands(close);
    const bollingerBandPackets: any = {};

    
    const dataBBW = bollingerBandsWidth(dataBB);
    const bandWidthPackets: any = {};
    const bandWidthEma90Packets: any = {};
    tsmp.forEach((t: any, i: number) => {
        bollingerBandPackets[t] = {
            upper: dataBB.upperBand[i],
            middle: dataBB.middleBand[i],
            lower: dataBB.lowerBand[i]
        }
        bandWidthPackets[t] = dataBBW.bandWidth[i];
        bandWidthEma90Packets[t] = dataBBW.bandWidthEma90[i]
    });

    if (!fs.existsSync(`./data/${sym}/BollingerBands/`)) fs.mkdirSync(`./data/${sym}/BollingerBands/`);
    writeFileSync(`./data/${sym}/BollingerBands/bollingerBands.json`, JSON.stringify(bollingerBandPackets));
    writeFileSync(`./data/${sym}/BollingerBands/bandWidth.json`, JSON.stringify(bandWidthPackets));
    writeFileSync(`./data/${sym}/BollingerBands/bandWidthEma90.json`, JSON.stringify(bandWidthEma90Packets));
    return;
};