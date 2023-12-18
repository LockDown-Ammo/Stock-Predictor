import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { volumeWeightedAveragePrice } from "indicatorts";

let PERIOD = 14

export default class VWAP extends Indicator {
    public data: BasicIndicatorData[] = [{}];

    constructor(sym: Symbol, type: IntervalType) {
        super('VWAP', sym, ['VWAP'], type);
        PERIOD = (type == IntervalType.LONG ? 14 : 7)
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const dataVWAP = volumeWeightedAveragePrice(PERIOD, close, volume);
        tsmp.forEach((t: any, i: number) => {
            this.data[0][t] = dataVWAP[i]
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