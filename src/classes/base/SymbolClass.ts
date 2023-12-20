import { IndicatorClass, longIndicatorMap, shortIndicatorMap } from "../../indicators/indicators.js";
import { ProfileData, SymbolPacket } from "../../interface/Packets.js";
import { IntervalType, State, StockState, Symbol, rngeIntValues } from "../../interface/constants.js";
import Indicator from "./indicatorBase.js";

export default class SymbolClass {
    public name: Symbol;
    public shortData: SymbolPacket;
    public longData: SymbolPacket;
    public periods: rngeIntValues[];
    public shortIndicators: { [key: string]: IndicatorClass } = {}
    public longIndicators: { [key: string]: IndicatorClass } = {}
    public lastFetch: number;
    public currentState: StockState = StockState.NEUTRAL;
    public profile: any


    constructor(name: Symbol, shortData: SymbolPacket, longData: SymbolPacket, periods: rngeIntValues[], profile: any) {
        this.name = name;
        this.shortData = shortData;
        this.longData = longData;
        this.periods = periods;
        this.profile = profile
        for (let indi in shortIndicatorMap) {
            this.shortIndicators[indi] = shortIndicatorMap[indi](this.name)
        }
        for (let indi in longIndicatorMap) {
            this.longIndicators[indi] = longIndicatorMap[indi](this.name)
        }
        this.lastFetch = Date.now();
    }

    public calculateIndicators(indicators: string[], type: IntervalType): void {
        const tsmp = this.longData.data.map((v) => Object.keys(v)[0]);
        const open = this.longData.data.map((v, i: number) => v[tsmp[i]].open);
        const close = this.longData.data.map((v, i: number) => v[tsmp[i]].close);
        const high = this.longData.data.map((v, i: number) => v[tsmp[i]].high);
        const low = this.longData.data.map((v, i: number) => v[tsmp[i]].low);
        const volume = this.longData.data.map((v, i: number) => v[tsmp[i]].volume);

        const t = this.shortData.data.map((v) => Object.keys(v)[0]);
        const o = this.shortData.data.map((v, i: number) => v[t[i]].open);
        const c = this.shortData.data.map((v, i: number) => v[t[i]].close);
        const h = this.shortData.data.map((v, i: number) => v[t[i]].high);
        const l = this.shortData.data.map((v, i: number) => v[t[i]].low);
        const v = this.shortData.data.map((v, i: number) => v[t[i]].volume);

        for (let indi of indicators) {
            if (type == IntervalType.LONG) this.longIndicators[indi].calculate(tsmp, open, high, low, close, volume)
            if (type == IntervalType.SHORT) this.shortIndicators[indi].calculate(t, o, h, l, c, v)
        }
    }
    public setShortData(data: SymbolPacket): void {
        this.shortData = data;
        this.lastFetch = Date.now();
    }
    public setLongData(data: SymbolPacket): void {
        this.longData = data;
        this.lastFetch = Date.now();
    }
    public getState() {
        const signals = {
            BUY: 0,
            NEUTRAL: 0,
            SELL: 0
        }
        for (let indi in longIndicatorMap) {
            const signal = this.longIndicators[indi]?.state;
            if(signal == State.BUY) signals.BUY = signals.BUY + 1;
            if(signal == State.NEUTRAL) signals.NEUTRAL = signals.NEUTRAL + 1;
            if(signal == State.SELL) signals.SELL = signals.SELL + 1
        }
        return signals;
    }
}