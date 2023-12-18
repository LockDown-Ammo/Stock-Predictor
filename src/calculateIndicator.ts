import stocks from "../index.js"
import { IntervalType, Symbol } from "./interface/constants.js"

export default (symbols: Symbol[], indicators: string[], type: IntervalType) => {
    for (const sym of symbols) {
        stocks.get(sym)?.calculateIndicators(indicators, type)
    }
}