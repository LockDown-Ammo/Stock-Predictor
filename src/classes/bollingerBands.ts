import Indicator from "./base/indicatorBase.js";
import { BasicIndicatorData, BollingerBandsData } from "../interface/indicators.js";
import { IntervalType, State, Symbol } from "../interface/constants.js";
import { writeData } from "../../utils/fileSystems.js";
import { bollingerBands, bollingerBandsWidth } from "indicatorts";

export default class BollingerBands extends Indicator {
    public data: [BollingerBandsData, BasicIndicatorData, BasicIndicatorData] = [{}, {}, {}];

    constructor(sym: Symbol, type: IntervalType) {
        super('BollingerBands', sym, ['bollingerBands', 'bandWidth', 'bandWidthEma90'], type);
    }
    public calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void {
        const dataBB = bollingerBands(close);
        const dataBBW = bollingerBandsWidth(dataBB);
        tsmp.forEach((t, i) => {
            this.data[0][t] = {
                upper: dataBB.upperBand[i],
                middle: dataBB.middleBand[i],
                lower: dataBB.lowerBand[i]
            }
            this.data[1][t] = dataBBW.bandWidth[i];
            this.data[2][t] = dataBBW.bandWidthEma90[i]
        });
        this.saveData();
        this.calculateState(close);
        return;
    }
    public getData(file: string): BollingerBandsData | BasicIndicatorData {
        if (!(file in this.files)) return this.data[0];
        return this.data[this.files.indexOf(file)];
    }
    private saveData(): void {
        for (let i = 0; i < this.files.length; i++) {
            writeData(this.saveDir, this.files[i] + '.json', JSON.stringify(this.data[i]))
        }
    }

    public calculateState(close: number[]): void {
        const currBB = Object.values(this.data[0])[Object.values(this.data[0]).length - 1]
        const prevBB = Object.values(this.data[0])[Object.values(this.data[0]).length - 2]
        const currClose = close[close.length - 1]
        const prevClose = close[close.length - 2]
        if ((currClose > currBB.upper && prevClose <= prevBB.upper) || (prevClose <= prevBB.lower && currClose > currBB.lower)) this.state = State.BUY;
        else if ((currClose < currBB.lower && prevClose >= prevBB.lower) || (prevClose >= prevBB.upper && currClose < currBB.upper)) this.state = State.SELL;
        else this.state = State.NEUTRAL
    }

}