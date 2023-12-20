import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, State, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { macd } from "indicatorts";

export default class MACD extends Indicator {
    public data: BasicIndicatorData[] = [{}, {}];

    constructor(sym: Symbol, type: IntervalType) {
        super('macd', sym, ['macdLine', 'signalLine'], type);
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const dataMacd = macd(close);
        tsmp.forEach((t: any, i: number) => {
            this.data[0][t] = dataMacd.macdLine[i];
            this.data[1][t] = dataMacd.signalLine[i]
        });
        this.saveData();
        return;
    }
    public getData(file: string): BasicIndicatorData {
        if (!(file in this.files)) return this.data[0];
        return this.data[this.files.indexOf(file)];
    }
    private saveData(): void {
        for (let i = 0; i < this.files.length; i++) {
            writeData(this.saveDir, this.files[i] + '.json', JSON.stringify(this.data[i]))
        }
    }

    public calculateState() {
        const currMACD = Object.values(this.data[0])[Object.values(this.data[0]).length - 1],
            prevMACD = Object.values(this.data[0])[Object.values(this.data[0]).length - 2]
        const currSignal = Object.values(this.data[1])[Object.values(this.data[1]).length - 1],
            prevSignal = Object.values(this.data[1])[Object.values(this.data[1]).length - 2]
        if(prevMACD <= prevSignal && currMACD > currSignal) this.state = State.BUY;
        else if(prevMACD >= prevSignal && currMACD < currSignal) this.state = State.SELL;
        else this.state = State.NEUTRAL;
        return;
    }
}