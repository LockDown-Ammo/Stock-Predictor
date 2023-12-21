import { Express, Request, Response, Router } from 'express';
import { readFileSync } from 'fs';
import ApiError from '../../src/classes/base/ApiError.js';
import controller from '../../utils/controller.js';
import { rangeInterval } from '../../utils/constants.js';
import stocks from '../../index.js';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.get('/:sym/quote', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const range = req.query.range?.toString()
        const interval = req.query.interval?.toString()
        if (!range || !interval) throw new ApiError(1011, 'VALIDATION_FAIL', 'Parameters failed Validation check', 400);
        const r = rangeInterval.map(v => v.join(""))
        if (r.indexOf(range + interval) == - 1) throw new ApiError(1011, 'VALIDATION_FAIL', 'Parameters failed Validation check', 422);

        const symStocks = stocks.get(req.params.sym)
        if(symStocks){
            if(r.indexOf(range + interval) == 0){
                res.send(JSON.stringify(symStocks.shortData))
                return;
            }
            res.send(JSON.stringify(symStocks.longData))
            return;
        }
        const data = readFileSync(`./data/${req.params.sym}/${range + interval}.json`, 'utf8')
        if (!data) throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)
        res.send(data);
    }))

    symRouter.get('/:sym/signal', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const symStocks = stocks.get(req.params.sym)
        if(symStocks){
            return res.send(JSON.stringify(symStocks.getState()))
        }
        throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)
    }))
}