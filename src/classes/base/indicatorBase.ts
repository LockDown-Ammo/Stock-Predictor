import { Symbol } from "../../interface/constants.js";

export default abstract class Indicator {
    public name: string;
    public files: string[];
    public symbol: Symbol;
    protected saveDir: string;

    constructor(name: string, sym: Symbol, files: string[]) {
        this.name = name;
        this.files = files;
        this.symbol = sym;
        this.saveDir = './data/' + this.symbol + '/' + this.name;
    }

    protected abstract calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void;
    protected handleError(e: unknown): void {
        return;
    }
}
