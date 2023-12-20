import { awesomeOscillator, ichimokuCloud, stochasticOscillator, vwma } from "indicatorts";
import { IndicatorClass, longIndicatorMap, shortIndicatorMap } from "../../indicators/indicators.js";
import { News, ProfileData, SymbolPacket } from "../../interface/Packets.js";
import { IntervalType, State, StockState, Symbol, rngeIntValues } from "../../interface/constants.js";
import Indicator from "./indicatorBase.js";

const SIGNAL_PERIOD: number = 7;

export default class SymbolClass {
    public name: Symbol;
    public shortData: SymbolPacket;
    public longData: SymbolPacket;
    public periods: rngeIntValues[];
    public shortIndicators: { [key: string]: IndicatorClass } = {}
    public longIndicators: { [key: string]: IndicatorClass } = {}
    public lastFetch: number;
    public currentState: StockState = StockState.NEUTRAL;
    public profile: ProfileData;
    public news: News[] = [];


    constructor(name: Symbol, shortData: SymbolPacket, longData: SymbolPacket, periods: rngeIntValues[], profile: ProfileData) {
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

        const tsmp = this.longData.data.map((v) => Object.keys(v)[0]);
        const open = this.longData.data.map((v, i: number) => v[tsmp[i]].open);
        const close = this.longData.data.map((v, i: number) => v[tsmp[i]].close);
        const high = this.longData.data.map((v, i: number) => v[tsmp[i]].high);
        const low = this.longData.data.map((v, i: number) => v[tsmp[i]].low);
        const volume = this.longData.data.map((v, i: number) => v[tsmp[i]].volume);

        const currClose = close[close.length - 1]
        const prevClose = close[close.length - 2]

        const signals = {
            BUY: 0,
            NEUTRAL: 0,
            SELL: 0
        }
        for (let indi in longIndicatorMap) {
            const signal = this.longIndicators[indi]?.state;
            if (signal == State.BUY) signals.BUY++;
            if (signal == State.NEUTRAL) signals.NEUTRAL++;
            if (signal == State.SELL) signals.SELL++;
        }

        //VWMA
        let maData = vwma(20, close, volume)
        if (currClose > maData[maData.length - 1] && prevClose <= maData[maData.length - 2]) signals.BUY++;
        else if (currClose < maData[maData.length - 1] && prevClose >= maData[maData.length - 2]) signals.SELL++;
        else signals.NEUTRAL++;

        //IchimokuCloud
        let ichimokuValues = ichimokuCloud(high, low, close)
        if ((ichimokuValues.conversionLine[close.length - 1] > ichimokuValues.baseLine[close.length - 1]) &&
            close[close.length - 1] < Math.max(ichimokuValues.leadingSpanA[close.length - 1], ichimokuValues.leadingSpanB[close.length - 1])) signals.BUY++;
        else if ((ichimokuValues.conversionLine[close.length - 1] < ichimokuValues.baseLine[close.length - 1]) &&
            close[close.length - 1] > Math.min(ichimokuValues.leadingSpanA[close.length - 1], ichimokuValues.leadingSpanB[close.length - 1]))
            signals.SELL++
        else
            signals.NEUTRAL++;


        //Awesome Oscillator
        maData = awesomeOscillator(high, low)
        for (let i = 0; i < SIGNAL_PERIOD; i++) {
            const currMA = maData[close.length - 1];
            const prevMA = maData[close.length - 2]

            if (currMA > 0 && prevMA <= 0) { signals.BUY++; break }
            else if (currMA < 0 && prevMA >= 0) { signals.SELL++; break }
            else if (i == SIGNAL_PERIOD - 1) signals.NEUTRAL++;
        }

        //Stochastic oscillator
        const stochasticValues = stochasticOscillator(high, low, close);
        if (stochasticValues.k[close.length - 1] > stochasticValues.d[close.length - 1] &&
            stochasticValues.k[close.length - 2] < stochasticValues.d[close.length - 2] &&
            stochasticValues.d[close.length - 1] < 20) {
            signals.BUY++;
        } else if (stochasticValues.k[close.length - 1] < stochasticValues.d[close.length - 1] &&
            stochasticValues.k[close.length - 2] > stochasticValues.d[close.length - 2] &&
            stochasticValues.d[close.length - 1] > 80) {
            signals.SELL++;
        } else {
            signals.NEUTRAL++;
        }

        return signals;
    }
}