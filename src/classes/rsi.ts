import { customRsi } from "indicatorts";
import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";

let period = 14

export default class RSI extends Indicator {
    public data: BasicIndicatorData[] = [{}];

    constructor(sym: Symbol, type: IntervalType) {
        super('rsi', sym, ['rsi'], type);
        period = (type == IntervalType.LONG ? 14 : 7)
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const dataRsi = customRsi(period, close)
        tsmp.forEach((t, i) => {
            this.data[0][t] = dataRsi[i]
        });
        this.saveData();
        return;
    }
    public getData(file: string): BasicIndicatorData {
        if(!(file in this.files)) return this.data[0];
        return this.data[this.files.indexOf(file)];
    }
    private saveData(): void {
        for (let i = 0; i < this.files.length; i++) {
            writeData(this.saveDir, this.files[i] + '.json', JSON.stringify(this.data[i]))
        }
    }
}