import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { ema } from "indicatorts";

export default class EMA extends Indicator {
    public data: BasicIndicatorData[] = [{}, {}, {}];

    constructor(sym: Symbol) {
        super('ema', sym, ['ema50', 'ema200', 'goldenCrossover']);
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const period50 = ema(50, close);
        const period200 = ema(200, close);;
        tsmp.forEach((t: any, i: number) => {
            this.data[0][t] = period50[i];
            this.data[1][t] = period200[i];
            if (period200[i] - period50[i] == 0)
                this.data[2][t] = period50[i];
            else if ((period200[i] - period50[i]) * (period200[i - 1] - period50[i - 1]) < -0.1)
                this.data[2][t] = period50[i];;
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