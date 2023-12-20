import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, State, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { add, subtract, abs, multiplyBy, divideBy } from '../../utils/arrayOperations.js'
import { max, shiftRightBy } from '../../utils/arrayTransformations.js'

const PERIOD = 10;
const MULTPLIER = 3;

export default class Supertrend extends Indicator {
    public data: BasicIndicatorData[] = [{}];

    constructor(sym: Symbol, type: IntervalType) {
        super('supertrend', sym, ['supertrend'], type);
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

        const dataSupertrend: number[] = new Array<number>(close.length);
        const hl2 = divideBy(add(high, low), 2);
        const upperBand = add(hl2, multiplyBy(dataATR, MULTPLIER));
        const lowerBand = subtract(hl2, multiplyBy(dataATR, MULTPLIER));
        const dir = new Array<1 | -1>(close.length);

        for (let i = 1; i < close.length; i++) {
            dir[i] = 1
            if (close[i] > upperBand[i - 1]) dir[i] = 1;
            else if (close[i] < lowerBand[i - 1]) dir[i] = -1;
            else {
                dir[i] = dir[i - 1]
                if (dir[i] > 0 && lowerBand[i] < lowerBand[i - 1])
                    lowerBand[i] = lowerBand[i - 1];
                if (dir[i] < 0 && upperBand[i] > upperBand[i - 1])
                    upperBand[i] = upperBand[i - 1];
            }

            if (dir[i] > 0) dataSupertrend[i] = lowerBand[i]
            else dataSupertrend[i] = upperBand[i]

            if (close[i] < Math.abs(dataSupertrend[i - 1])) dataSupertrend[i] = -1 * dataSupertrend[i]

        }
        tsmp.forEach((t, i: number) => {
            this.data[0][t] = dataSupertrend[i];
        });
        this.saveData();
        this.calculateState()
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

    public calculateState(): void {
        const currTrend = Object.values(this.data[0])[Object.values(this.data[0]).length - 1] ?? 0
        if(currTrend > 0) this.state = State.BUY;
        else if(currTrend < 0) this.state = State.SELL
        else this.state = State.NEUTRAL;
    }
}