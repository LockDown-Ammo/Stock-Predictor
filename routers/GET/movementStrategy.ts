import { Express, Request, Response, Router } from 'express';
import { readFileSync } from 'fs';
import ApiError from '../../src/classes/base/ApiError.js';
import controller from '../../utils/controller.js';
import { rangeInterval } from '../../utils/constants.js';
import stocks from '../../index.js';
import SymbolClass from '../../src/classes/base/SymbolClass.js';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.get('/SHORT/', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const symbols = [...stocks.keys()];
        const values = [...stocks.values()];
        const sales = values.map((sym: SymbolClass) => sym.profile.sales)
        const profitGrowth = values.map((sym: SymbolClass) => sym.profile.profitGrowth)
        const EPS = values.map((sym: SymbolClass) => sym.profile.EPS)
        const PE = values.map((sym: SymbolClass) => sym.profile.PE)
        const ROE = values.map((sym: SymbolClass) => sym.profile.ROE)
        const dividendYield = values.map((sym: SymbolClass) => sym.profile.dividendYield)
        const debtToEquity = values.map((sym: SymbolClass) => sym.profile.debtToEquity)

        const picked = [];

        for (let i = 0; i < symbols.length; i++) {
            if (PE[i] < 25) continue;
            if (EPS[i] < 10) continue;
            if (profitGrowth[i] < 10) continue;
            if (sales[i] < 15) continue;
            picked.push({
                symbol: symbols[i],
                profile: stocks.get(symbols[i])?.profile
            })
        }
        res.send(JSON.stringify({
            data: picked
        }));
        return;

    }))

    symRouter.get('/LONG', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const symbols = [...stocks.keys()];
        const values = [...stocks.values()];
        const sales = values.map((sym: SymbolClass) => sym.profile.sales)
        const profitGrowth = values.map((sym: SymbolClass) => sym.profile.profitGrowth)
        const EPS = values.map((sym: SymbolClass) => sym.profile.EPS)
        const PE = values.map((sym: SymbolClass) => sym.profile.PE)
        const ROE = values.map((sym: SymbolClass) => sym.profile.ROE)
        const dividendYield = values.map((sym: SymbolClass) => sym.profile.dividendYield)
        const debtToEquity = values.map((sym: SymbolClass) => sym.profile.debtToEquity)

        const picked = [];

        for (let i = 0; i < symbols.length; i++) {
            if (PE[i] > 15) continue;
            if (ROE[i] < 15) continue;
            if (dividendYield[i] < 1) continue;
            if (debtToEquity[i] > 1) continue;
            picked.push({
                symbol: symbols[i],
                profile: stocks.get(symbols[i])?.profile
            })
        }

        res.send(JSON.stringify({
            data: picked
        }));
        return;
    }))
}