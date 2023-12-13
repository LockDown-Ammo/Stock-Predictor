import { Express, Router } from 'express';
import { constantMaps } from '../../src/index.js';
import { readFileSync } from 'fs';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.get('/:sym/quote', (req, res) => {
        res.setHeader('Content-Type', 'application/json'); 
        res.setHeader('Access-Control-Allow-Origin', '*');
        if(constantMaps.symbols.indexOf(req.params.sym) === -1) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `${req.params.sym} not recognised. Choose from: ${constantMaps.symbols.join(',')}`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const range: any = req.query.range
        const interval: any = req.query.interval
        if(!range || !interval) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `Invalid range or interval`
            }
            res.send(JSON.stringify(err))
            return;
        }
        if(constantMaps.rangeInterval.indexOf(range+interval) === - 1){
            res.status(400)
            const err = {
                name: "Bad request",
                error: `Invalid range or interval`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const data = readFileSync(`./data/${req.params.sym}/${range+interval}.json`, 'utf8')
        res.send(data);
    })
}