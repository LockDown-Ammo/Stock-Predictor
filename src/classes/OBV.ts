import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";

export default class OBV extends Indicator {
    public data: BasicIndicatorData[] = [{}];

    constructor(sym: Symbol, type: IntervalType) {
        super('OBV', sym, ['OBV'], type);
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        let dataOBV: number[] = [0];
        this.data[0][tsmp[0]] = 0
        tsmp.forEach((t, i) => {
            if (i != 0) {
                if (close[i] > close[i - 1]) dataOBV[i] = dataOBV[i - 1] + volume[i];
                if (close[i] == close[i - 1]) dataOBV[i] = dataOBV[i - 1];
                if (close[i] < close[i - 1]) dataOBV[i] = dataOBV[i - 1] - volume[i]
                this.data[0][t] = dataOBV[i]
            }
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