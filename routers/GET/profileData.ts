import { Express, Request, Response, Router } from 'express';
import scrapeData from '../../src/symbolProfile.js';
import controller from '../../utils/controller.js';
import ApiError from '../../src/classes/base/ApiError.js';

const symMap: { [key: string]: string } = {
    "TATAMOTORS.NS": "tata-motors-ltd"
}

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.get('/:sym/profile', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const data = await scrapeData(symMap[req.params.sym])
        if (!data) throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)
        if (data.error !== null) throw new ApiError(1003, 'FETCH_FAIL', data.error.message, data.error.code)
        res.send(data);
    }))
}