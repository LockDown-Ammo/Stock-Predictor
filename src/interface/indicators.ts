export interface BasicIndicatorData {
    [key: string]: number;
}
export interface BollingerBandsData {
    [key: string]: {
        upper: number,
        middle: number,
        lower: number
    }
}