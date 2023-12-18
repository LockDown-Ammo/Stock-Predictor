import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { add, subtract, abs, multiplyBy, divideBy } from '../../utils/arrayOperations.js'
import { max, shiftRightBy } from '../../utils/arrayTransformations.js'

let PERIOD: number = 10;

export default class ATR extends Indicator {
    public data: BasicIndicatorData[] = [{}, {}];

    constructor(sym: Symbol, type: IntervalType) {
        super('ATR', sym, ['atr', 'tr'], type);
        PERIOD = type == IntervalType.LONG ? 10 : 7
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const prevClose = shiftRightBy(close, 1);

        const tr = max(
            subtract(high, low),
            abs(subtract(prevClose, high)),
            abs(subtract(prevClose, low))
        );
        const dataATR = new Array<number>(tr.length);
        for (let i = 0, sum = 0; i < dataATR.length; i++) {
            sum = sum + tr[i];
            if (i < PERIOD) {
                dataATR[i] = sum / i + 1;
            } else {
                dataATR[i] = (dataATR[i - 1] * (PERIOD - 1) + tr[i]) / PERIOD;
            }
        }
        tsmp.forEach((t, i: number) => {
            this.data[0][t] = dataATR[i]
            this.data[1][t] = tr[i]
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