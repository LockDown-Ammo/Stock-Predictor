import { Express, Request, Response, Router } from 'express';
import { Dirent, readFileSync, readdirSync } from 'fs';
import controller from '../../utils/controller.js'
import ApiError from '../../src/classes/base/ApiError.js';

export default async (app: Express, symRouter: Router): Promise<void> => {

    symRouter.get('/:sym/indicators/', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const indicators: any = {};
        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0, -5))
            }
        })
        if (!indicators) throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)
        res.send(indicators)
    }))

    symRouter.get('/:sym/indicators/:indicator', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        const indicators: any = {};

        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0,-5))
            }
        })
        if (!(req.params.indicator in indicators)) throw new ApiError(1007, 'INVALID_INDICATOR', 'Indicator not found', 400);       
        if (!indicators || !indicators[req.params.indicator]) throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)

        res.send(indicators[req.params.indicator])
    })

    symRouter.get('/:sym/indicators/:indicator/:file', controller(async (req: Request, res: Response) => {
        res.setHeader('Content-Type', 'application/json');
        const indicators: any = {};

        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0, -5))
            }
        })
        
        if (!(req.params.indicator in indicators)) throw new ApiError(1007, 'INVALID_INDICATOR', 'Indicator not found', 400);
        if (indicators[req.params.indicator].indexOf(req.params.file) === -1) throw new ApiError(1009, 'INVALID_FILE_NAME', 'File not found', 400);
        
        const data = readFileSync(`./data/${req.params.sym}/${req.params.indicator}/${req.params.file}.json`, 'utf8')
        if (!data) throw new ApiError(1005, 'READ_FAIL', 'Could not read data.', 500)
        
        res.send(data);
    }))
}