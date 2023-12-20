import { rangeInterval, symbols } from "../../utils/constants.js";
const symList = [...symbols] as const;
const rngeIntvl = [...rangeInterval] as const;

export type Symbol = typeof symList[number]
export type rngeIntValues = typeof rngeIntvl[number]

export enum IntervalType {
    LONG = 'LONG',
    SHORT = 'SHORT'
}
export enum StockState {
    STRONG_BUY = 2,
    BUY = 1,
    NEUTRAL = 0,
    SELL = -1,
    STRONG_SELL = -2
}

export enum State {
    BUY = 1,
    NEUTRAL = 0,
    SELL = -1
}
