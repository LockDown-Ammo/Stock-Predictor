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
import { IntervalType, Symbol } from "../interface/constants.js";

export const shortIndicatorMap: { [key: string]: Function} = {
    'AD': (sym: Symbol) => new AD(sym, IntervalType.SHORT),
    'BollingerBands': (sym: Symbol) => new BollingerBands(sym, IntervalType.SHORT),
    'dema': (sym: Symbol) => new DEMA(sym, IntervalType.SHORT),
    'rsi': (sym: Symbol) => new RSI(sym, IntervalType.SHORT),
    'ema': (sym: Symbol) => new EMA(sym, IntervalType.SHORT),
    'macd': (sym: Symbol) => new MACD(sym, IntervalType.SHORT),
    'OBV': (sym: Symbol) => new OBV(sym, IntervalType.SHORT),
    'supertrend': (sym: Symbol) => new Supertrend(sym, IntervalType.SHORT),
    'ATR': (sym: Symbol) => new ATR(sym, IntervalType.SHORT),
    'VWAP': (sym: Symbol) => new VWAP(sym, IntervalType.SHORT),
}

export const longIndicatorMap: { [key: string]: Function} = {
    'AD': (sym: Symbol) => new AD(sym, IntervalType.LONG),
    'BollingerBands': (sym: Symbol) => new BollingerBands(sym, IntervalType.LONG),
    'dema': (sym: Symbol) => new DEMA(sym, IntervalType.LONG),
    'rsi': (sym: Symbol) => new RSI(sym, IntervalType.LONG),
    'ema': (sym: Symbol) => new EMA(sym, IntervalType.LONG),
    'macd': (sym: Symbol) => new MACD(sym, IntervalType.LONG),
    'OBV': (sym: Symbol) => new OBV(sym, IntervalType.LONG),
    'supertrend': (sym: Symbol) => new Supertrend(sym, IntervalType.LONG),
    'ATR': (sym: Symbol) => new ATR(sym, IntervalType.LONG),
    'VWAP': (sym: Symbol) => new VWAP(sym, IntervalType.LONG),
}

export type IndicatorClass = AD | BollingerBands | DEMA | RSI | EMA | MACD | OBV | Supertrend | ATR | VWAP
