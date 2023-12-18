export function shiftFillRight(values: number[], n: number, fill: number): number[] {
    const result = new Array<number>(values.length + n)
    for (let i = 0; i < values.length; i++) {
        if (i < n) result[i] = fill;
        else result[i] = values[i - n]
    }
    return result;
}
export function shiftRightBy(values: number[], n: number): number[] {
    return shiftFillRight(values, n, 0);
}

export function transpose(...values: number[][]): number[][] {
    const result = new Array<number[]>(values[0].length);
    for (let i = 0; i < result.length; i++){
        result[i] = new Array<number>(values.length);
        for(let j = 0; j < result[i].length; j++){
            result[i][j] = values[j][i];
        }
    }
    return result;
}
export function max(...values: number[][]): number[] {
    return transpose(...values).map((r: number[]) => Math.max(...r));
}

