import AD from "../classes/AD.js";
import BollingerBands from "../classes/bollingerBands.js";
import DEMA from "../classes/dema.js";
import RSI from "../classes/rsi.js";
import EMA from "../classes/ema.js";
import MACD from "../classes/macd.js";
import OBV from "../classes/OBV.js";
import Supertrend from "../classes/supertrend.js";
import VWAP from "../classes/VWAP.js";
import ATR from "../classes/ATR.js";
import { Symbol } from "../interface/constants.js";

export const indicatorMap: { [key: string]: Function} = {
    'AD': (sym: Symbol) => new AD(sym),
    'BollingerBands': (sym: Symbol) => new BollingerBands(sym),
    'dema': (sym: Symbol) => new DEMA(sym),
    'rsi': (sym: Symbol) => new RSI(sym),
    'ema': (sym: Symbol) => new EMA(sym),
    'macd': (sym: Symbol) => new MACD(sym),
    'OBV': (sym: Symbol) => new OBV(sym),
    'supertrend': (sym: Symbol) => new Supertrend(sym),
    'ATR': (sym: Symbol) => new ATR(sym),
    'VWAP': (sym: Symbol) => new VWAP(sym),
}

export type IndicatorClass = AD | BollingerBands | DEMA | RSI | EMA | MACD | OBV | Supertrend | ATR | VWAP
