import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData } from "../interface/indicators.js";
import { IntervalType, State, Symbol } from "../interface/constants.js";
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
        this.calculateState(close)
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

    public calculateState(close: number[]) {
        // const currVWAP = Object.values(this.data[0])[Object.values(this.data[0]).length - 1]
        // if (currVWAP > close[close.length - 1]) this.state = State.BUY;
        // else if (currVWAP < close[close.length - 1]) this.state = State.SELL;
        // else this.state = State.NEUTRAL
    }
}