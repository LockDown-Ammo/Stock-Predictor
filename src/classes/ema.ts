import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, State, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { ema } from "indicatorts";

let periods = [50, 200]
const SIGNAL_PERIOD = 7

export default class EMA extends Indicator {
    public data: BasicIndicatorData[] = [{}, {}, {}];

    constructor(sym: Symbol, type: IntervalType) {
        super('ema', sym, ['ema50', 'ema200', 'goldenCrossover'], type);
        periods = (type == IntervalType.LONG ? [50, 200] : [7, 14])
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const period50 = ema(periods[0], close);
        const period200 = ema(periods[1], close);;
        tsmp.forEach((t: any, i: number) => {
            this.data[0][t] = period50[i];
            this.data[1][t] = period200[i];
            if (period200[i] - period50[i] == 0)
                this.data[2][t] = period50[i];
            else if ((period200[i] - period50[i]) * (period200[i - 1] - period50[i - 1]) < -0.1)
                this.data[2][t] = period50[i];
        });
        this.calculateState();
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

    public calculateState(): void {
        for (let i = 0; i < SIGNAL_PERIOD; i++) {
            const currEma0 = Object.values(this.data[0])[Object.values(this.data[0]).length - i - 1],
                prevEma0 = Object.values(this.data[0])[Object.values(this.data[0]).length - i - 2]
            const currEma1 = Object.values(this.data[1])[Object.values(this.data[1]).length - i - 1],
                prevEma1 = Object.values(this.data[1])[Object.values(this.data[1]).length - i - 2]

            if (prevEma0 <= prevEma1 && currEma0 > currEma1) {
                this.state = State.BUY;
                break;
            }
            if (prevEma0 >= prevEma1 && currEma0 < currEma1) { 
                this.state = State.SELL;
                break;
            }
            this.state = State.NEUTRAL;
        }
    }
}