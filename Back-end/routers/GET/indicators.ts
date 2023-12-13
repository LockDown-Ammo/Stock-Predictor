import { Express, Router } from 'express';
import { constantMaps } from '../../src/index.js';
import { Dirent, readFileSync, readdirSync } from 'fs';

export default async (app: Express, symRouter: Router): Promise<void> => {

    symRouter.get('/:sym/indicators/', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (constantMaps.symbols.indexOf(req.params.sym) === -1) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `${req.params.sym} not recognised. Choose from: ${constantMaps.symbols.join(',')}`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const indicators: any = {};
        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0,-5))
            }
        })
        res.send(indicators)
    })
    symRouter.get('/:sym/indicators/:indicator', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (constantMaps.symbols.indexOf(req.params.sym) === -1) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `${req.params.sym} not recognised. Choose from: ${constantMaps.symbols.join(',')}`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const indicators: any = {};
        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0,-5))
            }
        })
        if (!(req.params.indicator in indicators)) {
            res.redirect('../indicators')
            return;
        }
        res.send(indicators[req.params.indicator])
    })
    symRouter.get('/:sym/indicators/:indicator/:file', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (constantMaps.symbols.indexOf(req.params.sym) === -1) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `${req.params.sym} not recognised. Choose from: ${constantMaps.symbols.join(',')}`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const indicators: any = {};
        readdirSync('./data/' + req.params.sym, { withFileTypes: true }).forEach((indic: Dirent) => {
            if (indic.isDirectory()) {
                indicators[indic.name] = readdirSync(`./data/${req.params.sym}/${indic.name}/`, { withFileTypes: true }).map(v => v.name.slice(0,-5))
            }
        })
        if (!(req.params.indicator in indicators)) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `Invalid indicator name`
            }
            res.send(JSON.stringify(err))
            return;
        }
        if (indicators[req.params.indicator].indexOf(req.params.file) === -1) {
            res.status(400)
            const err = {
                name: "Bad request",
                error: `Invalid file name`
            }
            res.send(JSON.stringify(err))
            return;
        }
        const data = readFileSync(`./data/${req.params.sym}/${req.params.indicator}/${req.params.file}.json`, 'utf8')
        res.send(data);
    })
}