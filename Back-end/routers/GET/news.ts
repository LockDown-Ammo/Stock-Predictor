import { Express, Router } from 'express';
import { constantMaps } from '../../src/index.js';
import news from '../../src/news.js';

export default async (app: Express, symRouter: Router): Promise<void> => {
    symRouter.get('/:sym/news', async (req, res) => {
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
        const data = await news(req.params.sym)
        if(data.error !== null){
            res.status(data.error.code)
            const err = {
                name: data.error.name,
                error: data.error.message
            }
            res.send(JSON.stringify(err))
            return;
        }
        res.send(data.news);
    })
}