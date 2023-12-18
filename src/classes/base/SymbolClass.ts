import { IndicatorClass, indicatorMap } from "../../indicators/indicators.js";
import { SymbolPacket } from "../../interface/Packets.js";
import { Symbol, rngeIntValues } from "../../interface/constants.js";
import Indicator from "./indicatorBase.js";

export default class SymbolClass {
    public name: Symbol;
    public shortData: SymbolPacket;
    public longData: SymbolPacket;
    public periods: rngeIntValues[];
    public indicators: { [key: string]: IndicatorClass } = {}
    public lastFetch: number;

    constructor(name: Symbol, shortData: SymbolPacket, longData: SymbolPacket, periods: rngeIntValues[]) {
        this.name = name;
        this.shortData = shortData;
        this.longData = longData;
        this.periods = periods;
        for (let indi in indicatorMap) {
            this.indicators[indi] = indicatorMap[indi](this.name)
        }
        this.lastFetch = Date.now();
    }

    public calculateIndicators(indicators: string[]): void {
        const tsmp = this.longData.data.map((v) => Object.keys(v)[0]);
        const open = this.longData.data.map((v, i: number) => v[tsmp[i]].open);
        const close = this.longData.data.map((v, i: number) => v[tsmp[i]].close);
        const high = this.longData.data.map((v, i: number) => v[tsmp[i]].high);
        const low = this.longData.data.map((v, i: number) => v[tsmp[i]].low);
        const volume = this.longData.data.map((v, i: number) => v[tsmp[i]].volume);
        for (let indi of indicators) {
            this.indicators[indi].calculate(tsmp, open, high, low, close, volume)
        }
    }
    public setShortData(data: SymbolPacket): void {
        this.shortData = data;
    }
    public setLongData(data: SymbolPacket): void {
        this.longData = data;
    }

}