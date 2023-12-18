import fs, { readFileSync, writeFileSync } from "fs";
import { atr } from "indicatorts";
import { max, shiftRightBy } from "../../utils/arrayTransformations.js";
import { abs, add, multiplyBy, subtract } from "../../utils/arrayOperations.js";
import { Symbol } from "../interface/constants.js";
import { ohlc } from "../interface/Packets.js";
const MULTPLIER: number = 3;
const PERIOD: number = 10;

export default ({tsmp, open, high, low, close, volume}: ohlc, sym: Symbol, id: string) => {

  const prevClose = shiftRightBy(close, 1);

  const tr = max(
    subtract(high, low),
    abs(subtract(prevClose, high)),
    abs(subtract(prevClose, low))
  );
  const dataATR = new Array<number>(tr.length);
  for (let i = 0, sum = 0; i < dataATR.length; i++) {
    sum = sum + tr[i];
    if (i < PERIOD) {
      dataATR[i] = sum / i + 1;
    } else {
      dataATR[i] = (dataATR[i - 1] * (PERIOD - 1) + tr[i]) / PERIOD;
    }
  }

  const dataSupertrend: number[] = new Array<number>(close.length);
  const hl2 = multiplyBy(add(high, low), 0.5);
  const upperBand = add(hl2, multiplyBy(dataATR, MULTPLIER));
  const lowerBand = subtract(hl2, multiplyBy(dataATR, MULTPLIER));
  const dir = new Array<1 | -1>(close.length);

  for (let i = 1; i < close.length; i++) {
    if (close[i] > upperBand[i - 1]) dir[i] = 1;
    else if (close[i] < lowerBand[i - 1]) dir[i] = -1;
    else {
      if (dir[i] > 0 && lowerBand[i] < lowerBand[i - 1])
        lowerBand[i] = lowerBand[i - 1];
      if (dir[i] < 0 && upperBand[i] > upperBand[i - 1])
        upperBand[i] = upperBand[i - 1];
    }

    if(dir[i] > 0) dataSupertrend[i] = lowerBand[i]
    else dataSupertrend[i] = upperBand[i]
  }

  const packets: any = {};
  const atrPackets: any = {};
  const trPackets: any = {};
  tsmp.forEach((t: any, i: number) => {
    const upperBand = close[i] + MULTPLIER * dataATR[i];
    const lowerBand = close[i] - MULTPLIER * dataATR[i];

    if (close[i - 1] > dataSupertrend[i - 1]) {
      if (close[i] <= upperBand) dataSupertrend.push(upperBand);
      else dataSupertrend.push(close[i - 1]);
    } else {
      if (close[i] >= lowerBand) dataSupertrend.push(lowerBand);
      else dataSupertrend.push(close[i - 1]);
    }

    packets[t] = dataSupertrend[i];
    atrPackets[t] = dataATR[i];
    trPackets[t] = tr[i];
  });

  if (!fs.existsSync(`./data/${sym}/supertrend`))
    fs.mkdirSync(`./data/${sym}/supertrend`);
  if (!fs.existsSync(`./data/${sym}/ATR`)) fs.mkdirSync(`./data/${sym}/ATR`);
  writeFileSync(`./data/${sym}/supertrend/supertrend.json`,JSON.stringify(packets));
  writeFileSync(`./data/${sym}/ATR/tr.json`, JSON.stringify(trPackets));
  writeFileSync(`./data/${sym}/ATR/atr.json`, JSON.stringify(atrPackets));
  return;
};
