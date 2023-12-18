import { WriteFileOptions, existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";

export function checkPath(path: string): boolean {
    return existsSync(path);
}

export function checkMakeDir(path: string): void {
    if (!existsSync(path)) mkdirSync(path)
    return;
}

export function writeData(path: string, filename: string, data: string, options?: WriteFileOptions): void {
    checkMakeDir(path);
    writeFileSync(`${path}/${filename}`, data, options)
    return;
}

export function readData(path: string, options?: any): any {
    return readFileSync(path, options);
}