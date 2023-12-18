import { Express, Request, Response, Router } from 'express';
import controller from '../../utils/controller.js';
import ApiError from '../../src/classes/base/ApiError.js';
import { rangeInterval, symbols } from '../../utils/constants.js';
import fetchSymbolData from '../../src/symbolData.js';
import stocks from '../../index.js';
import calculateIndicator from '../../src/calculateIndicator.js';
import { longIndicatorMap, shortIndicatorMap } from '../../src/indicators/indicators.js';
import { IntervalType } from '../../src/interface/constants.js';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.post('/refreshData', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');

        if ((!req.body.symbols) || (Object.keys(req.body).length > 1)) throw new ApiError(1011, 'VALIDATION_FAIL', 'Parameters failed Validation check', 400)
        if (!Array.isArray(req.body.symbols) || !(req.body.symbols.every((v: any) => typeof v === 'string'))) throw new ApiError(1011, 'VALIDATION_FAIL', 'Parameters failed Validation check', 422)

        const results = []
        for (let sym of req.body.symbols) {
            if (symbols.indexOf(sym) !== -1) {
                for (let ri of rangeInterval) {
                    const status: any = await fetchSymbolData(sym, ri)
                    if (status instanceof ApiError) results.push(status);
                    else if (status instanceof Error) throw status
                    if (status.lastFetch) {
                        if(rangeInterval.indexOf(ri) == 0){
                            stocks.get(sym)?.setShortData(status)
                        }else {
                            stocks.get(sym)?.setLongData(status)
                        }
                        stocks.get(sym)?.calculateIndicators(Object.keys(longIndicatorMap), IntervalType.LONG)
                        stocks.get(sym)?.calculateIndicators(Object.keys(shortIndicatorMap), IntervalType.SHORT)
                        results.push({ toJSON: () => { return "Success" } })
                    }
                }
            }
        }
        throw results
    }))
}