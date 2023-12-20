import fs, { readFileSync, writeFileSync } from "fs";
import { symbols, rangeInterval, suffixKey } from './utils/constants.js';
import apiErrorHandler from "./utils/handler.js"
import { IntervalType, Symbol, rngeIntValues } from "./src/interface/constants.js";
import { SymbolPacket } from "./src/interface/Packets.js";
import fetchSymbolData from "./src/symbolData.js";
import { checkMakeDir } from "./utils/fileSystems.js";
import SymbolClass from "./src/classes/base/SymbolClass.js";
import { longIndicatorMap, shortIndicatorMap } from "./src/indicators/indicators.js";
import express from 'express';
import calculateIndicator from "./src/calculateIndicator.js";
import scrapeSiteProfile from "./src/symbolProfile.js";

//Debugging
console.log("Starting....");

const stocks = new Map<Symbol, SymbolClass>();
export default stocks;

checkMakeDir('./data/')
for (const sym of symbols) {
  const dataSets = []
  for (const [r, i] of rangeInterval) {
    let data: any = await fetchSymbolData(sym, [r, i])
    if (!data.lastFetch) {
      data = readFileSync(`./data/${sym}/${r + i}.json`, 'utf-8')
    }
    dataSets.push(data)
  }
  checkMakeDir('./data/' + sym + '/LONG')
  checkMakeDir('./data/' + sym + '/SHORT')
  console.log(sym)
  let formattedSym = sym.split(".")[0]
  if( sym == 'M&M.NS') formattedSym = 'SCRIP-100520'
  stocks.set(sym, new SymbolClass(sym, dataSets[0], dataSets[1], rangeInterval, (await scrapeSiteProfile(formattedSym)).profileData))
}

calculateIndicator(symbols, Object.keys(longIndicatorMap), IntervalType.LONG)
calculateIndicator(symbols, Object.keys(shortIndicatorMap), IntervalType.SHORT)

const app = express();
app.listen(3000, () => {
  console.log("Server listening on 3000"), routerRunner();
});

const symRouter = express.Router();
const pageRouter = express.Router();

app.use("/data", symRouter);
app.use("/app", pageRouter);
app.use(apiErrorHandler)

symRouter.use(express.json())

symRouter.param('sym', (req, res, next, sym) => {
  if (symbols.indexOf(sym) === -1) {
    res.status(400)
    res.setHeader('Content-Type', 'application/json');
    const err = {
      name: "Bad request",
      error: `${req.params.sym} not recognised. Choose from: ${symbols.join(',')}`
    }
    return res.send(JSON.stringify(err))
  }
  next();
})

pageRouter.use(express.static('public'))

async function routerRunner() {
  let routers: any = {
    GET: [],
    POST: [],
    PATCH: [],
    PUT: [],
    DELETE: [],
    HEAD: [],
  };
  const routerFiles = fs.readdirSync("./routers/", { withFileTypes: true });
  for (const route of routerFiles) {
    const router = fs.readdirSync("./routers/" + route.name, {
      withFileTypes: true,
    });
    for (const file of router) {
      routers[route.name].push(
        await import(`./routers/${route.name}/${file.name.slice(0, -3)}.js`)
      );
    }
  }
  for (const route of routerFiles) {
    try {
      routers[route.name].forEach((r: any) => r.default(app, symRouter));
    } catch (e) {
      console.log(e);
    }
  }
}
pageRouter.all("*", (req, res) => {
  res.status(404)
  res.redirect('/app/404.html')
  return;
})
