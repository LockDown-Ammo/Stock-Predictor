import { rangeInterval, symbols } from "../../utils/constants.js";
const symList = [...symbols] as const;
const rngeIntvl = [...rangeInterval] as const;

export type Symbol = typeof symList[number]
export type rngeIntValues = typeof rngeIntvl[number]

export enum IntervalType { LONG = 'LONG', SHORT = 'SHORT'}