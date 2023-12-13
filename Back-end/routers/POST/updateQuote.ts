import { Express, Router } from 'express';
import { constantMaps } from '../../src/index.js';
import { readFileSync } from 'fs';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.post('/:sym/quote', (req, res) => {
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
        
    })
}