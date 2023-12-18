import axios from 'axios';
import cheerio, { load } from 'cheerio';

const profileData: { [key: string]: string } = {
    "market_cap": "",
    "average_vol_3m": "",
    "dividend_yield": "",
    "eps": "",
    "pe_ratio": "",
    "revenue": ""
}
const replaceChar: { [key: string]: string } = {
    " ": "_",
    "(": "",
    ")": "",
    ".": "_",
    "/": ""
}

const BASE_URL = 'https://in.investing.com/equities/';

async function scrapeData(sym: string) {
    try {
        const response = await axios.get(BASE_URL + sym);
        const $ = load(response.data);
        $('div.common-data-item').each((i, el) => {
            const t = $(el).children('dt.common-data-label').text().toLowerCase().replace(/[\s\.\(\)\/]/g, m => replaceChar[m])
            if (t in profileData) profileData[t] = $(el).children('dd.common-data-details').text().trim()
        })
        return {
            profileData: profileData,
            error: null
        }
    } catch (e) {
        return {
            profileData: {},
            error: {
                code: 500,
                message: "Internal error while fetching profile"
            }
        }
    }
}

export default scrapeData;