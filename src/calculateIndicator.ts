import stocks from "../index.js"
import { Symbol } from "./interface/constants.js"

export default (symbols: Symbol[], indicators: string[]) => {
    for (const sym of symbols) {
        stocks.get(sym)?.calculateIndicators(indicators)
    }
}