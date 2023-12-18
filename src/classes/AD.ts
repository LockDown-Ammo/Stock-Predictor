import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, Symbol } from "../interface/constants.js";
import { checkMakeDir, writeData } from "../../utils/fileSystems.js";

export default class AD extends Indicator {
    public data: BasicIndicatorData[] = [{}];

    constructor(sym: Symbol, type: IntervalType) {
        super('AD', sym, ['AD'], type);
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const dataAD = Array<number>(close.length)

        tsmp.forEach((t, i: number) => {
            let mfm = ((close[i] - low[i]) - (high[i] - close[i])) / (high[i] - low[i]);
            if (close[i] == close[i - 1]) mfm = 0
            dataAD[i] = mfm * volume[i]
            if (i > 0) dataAD[i] += dataAD[i - 1]
            this.data[0][t] = dataAD[i]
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
}