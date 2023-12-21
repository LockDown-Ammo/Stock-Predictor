import { IntervalType, State, Symbol } from "../../interface/constants.js";

export default abstract class Indicator {
    public name: string;
    public files: string[];
    public symbol: Symbol;
    public type: IntervalType;
    public state: State = State.NEUTRAL
    protected saveDir: string;

    constructor(name: string, sym: Symbol, files: string[], type: IntervalType) {
        this.name = name;
        this.files = files;
        this.symbol = sym;
        this.type = type
        this.saveDir = './data/' + this.symbol + '/' + this.type + '/' + this.name;
    }

    protected abstract calculate(tsmp: string[], open: number[], high: number[], low: number[], close: number[], volume: number[]): void;
    //public abstract calculateState(): void; 
    protected handleError(e: unknown): void {
        return;
    }
}
