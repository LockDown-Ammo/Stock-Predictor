export interface OHLCVpacket {
    [key: string]: {
        low: number;
        high: number;
        close: number;
        open: number;
        volume: number;
    };
};

export interface SymbolPacket {
    lastFetch: number;
    timezone: String;
    gmtOffset: Number;
    previousClose: Number;
    data: OHLCVpacket[];
};

export interface ohlc{
    tsmp: string[],
    open: number[],
    high: number[],
    low: number[],
    close: number[],
    volume: number[]
}

export interface News {
    news: string,
    confidence: number
}

export interface ProfileData {
    sales: number,
    profitGrowth: number,
    dividendYield: number,
    PE: number,
    EPS: number,
    ROE: number,
    debtToEquity: number
}