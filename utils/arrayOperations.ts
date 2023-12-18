export function abs(values: number[]): number[] {
    return values.map((value: number) => Math.abs(value));
}
export function extractSigns(values: number[]): number[] {
    return values.map((value: number) => value < 0 ? -1 : 1);
}

export function add(a: number[], b: number[]): number[] {
    const result = new Array<number>(a.length);
    for (let i = 0; i < a.length; i++)
        result[i] = b[i] + a[i];
    return result;
}
export function addBy(values: number[], n: number): number[] {
    const result = new Array<number>(values.length);
    for (let i = 0; i < values.length; i++)
        result[i] = values[i] + n;
    return result;
}

export function divide(a: number[], b: number[]): number[] {
    const result = new Array<number>(a.length);
    for (let i = 0; i < a.length; i++)
        result[i] = a[i] / b[i];
    return result;
}
export function divideBy(values: number[], n: number): number[] {
    const result = new Array<number>(values.length);
    for (let i = 0; i < values.length; i++)
        result[i] = values[i] / n;
    return result;
}

export function multiply(a: number[], b: number[]): number[] {
    const result = new Array<number>(a.length);
    for (let i = 0; i < a.length; i++)
        result[i] = a[i] * b[i];
    return result;
}
export function multiplyBy(values: number[], n: number): number[] {
    const result = new Array<number>(values.length);
    for (let i = 0; i < values.length; i++)
        result[i] = values[i] * n;
    return result;
}

export function subtract(a: number[], b: number[]): number[] {
    const result = new Array<number>(a.length);
    for (let i = 0; i < a.length; i++)
        result[i] = a[i] - b[i];
    return result;
}
export function subtractBy(values: number[], n: number): number[] {
    const result = new Array<number>(values.length);
    for (let i = 0; i < values.length; i++)
        result[i] = values[i] - n;
    return result;
}
