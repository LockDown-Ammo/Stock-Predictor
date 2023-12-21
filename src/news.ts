import axios, { AxiosResponse } from 'axios';
import cheerio from 'cheerio';
import { News } from './interface/Packets.js';
import getConfidence from './sentimentAnalysis.js';
import { writeFileSync } from 'fs';
import { writeData } from '../utils/fileSystems.js';

const PAGECOUNT = 50
const BASEURL = 'https://www.moneycontrol.com/news/tags/companies.html';
let news: News[] = [];

const symbolMap: { [key: string]: string } = {
  "JSWSTEEL.NS": "jsw",
  "ASIANPAINT.NS": "asianpaints",
  "AXISBANK.NS": "axis bank",
  "BHARTIARTL.NS": "airtel",
  "HDFCBANK.NS": "hdfc",
  "RELIANCE.NS": "reliance",
  "INFY.NS": "infosys",
  "TCS.NS": "tata consultancy",
  "LT.NS": "l&t",
  "M&M.NS": "mahindra",
  "TATAMOTORS.NS": "tata motors",
  "SBIN.NS": "sbi",
  "BAJAJ-AUTO.NS": "bajaj auto",
  "BAJFINANCE.NS": "bajaj finance",
  "MARUTI.NS": "maruti suzuki",
  "ONGC.NS": "ongc",
  "NTPC.NS": "ntpc",
  "TATASTEEL.NS": "tata steel",
  "HCLTECH.NS": "hcl",
  "HINDUNILVR.NS": "unilever",
}

const scrapeData = async (page: number, sym: string, confidence: boolean) => {
  const url = `${BASEURL}/page-${page}/`;
  try {
    const response: AxiosResponse = await axios.get(url);
    const html = response.data;
    const $ = cheerio.load(html);

    const liElements = $('li.clearfix');
    const liArray: string[] = [];

    liElements.each((index, element) => {
      liArray.push($(element).text().trim().toLowerCase());
    });

    for (let i = 0; i < liArray.length; i++) {
      if (liArray[i].includes(symbolMap[sym])) {
        if (confidence) {
          news.push({
            news: liArray[i].replace(/ {2,}/g, ' * '),
            confidence: await getConfidence(liArray[i].replace(/ {2,}/g, ' * '))
          });
        }else {
          news.push({
            news: liArray[i].replace(/ {2,}/g, ' * '),
            confidence: 0
          });
        }
      }
    }
    return true;
  } catch (error) {
    return { error: error, page: page };
  }
};

export default async (sym: string, confidence: boolean = true) => {
  for (let i = 0; i < PAGECOUNT; i++) {
    const res = await scrapeData(i, sym, confidence);
    if (res != true) continue
  }
  const temp = news
  news = []
  if (temp.length == 0) return {
    news: temp,
    error: {
      code: 500,
      name: "Internal Server Error",
      message: "Internal error while fetching news."
    }
  }
  writeData('./data/' + sym, 'news.json', JSON.stringify({ data: temp }))
  return {
    news: temp,
    error: null
  }
}
