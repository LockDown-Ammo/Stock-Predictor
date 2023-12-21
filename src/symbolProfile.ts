import axios from 'axios';
import cheerio, { load } from 'cheerio';
import { ProfileData } from './interface/Packets.js';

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

export async function scrapeData(sym: string) {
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

export default async function scrapeSiteProfile(sym: string): Promise<{ profileData: ProfileData, error: any}> {
    try {
        const response = await axios.get('https://ticker.finology.in/company/' + sym)
        const $ = load(response.data)
        const profile: ProfileData = {
            sales: 0,
            profitGrowth: 0,
            dividendYield: 0,
            PE: 0,
            EPS: 0,
            ROE: 0,
            debtToEquity: 0
        }

        profile.sales = parseFloat($('#mainContent_lblSalesGrowthorCasa').closest('.compess').find('.Number').text())
        profile.debtToEquity = parseFloat($('#mainContent_lblDebtEquity').closest('.cardsmall').find('.Number').text())
        profile.profitGrowth = parseFloat($('.compess').find("small:contains('Profit Growth')").closest('.compess').find('.Number').text())
        profile.dividendYield = parseFloat($('.compess').find("small:contains('Div. Yield')").closest('.compess').find('p').text())
        profile.PE = parseFloat($('.compess').find("small:contains('P/E')").closest('.compess').find('p').text())
        profile.EPS = parseFloat($('.compess').find("small:contains('EPS (TTM)')").closest('.compess').find('.Number').text())
        profile.ROE = parseFloat($('.compess').find("small:contains('ROE')").closest('.compess').find('.Number').text())

        return {
            profileData: profile,
            error: null
        };
    } catch (err) {
        return {
            profileData: {
                sales: 0,
                profitGrowth: 0,
                dividendYield: 0,
                PE: 0,
                EPS: 0,
                ROE: 0,
                debtToEquity: 0
            },
            error: {
                code: 500,
                message: "Internal error while fetching profile"
            }
        }
    }
}

// export async function scrapeTable() {
//     try {
//         const response = await axios.get('https://topstockresearch.com/rt/Stock/TATAMOTORS/FundamentalAnalysis', {
//             headers: {
//                 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
//             }
//         })
//         const $ = load(response.data)
//         const el = $('table.dtfc-has-left').find('tbody>tr').filter(function () {
//             return $(this).text().includes('Shareholders Equity Ratio')
//         }).text()
//         //.find('td').eq(1).text()
//         console.log(el)
//     } catch (e) { console.log(e) }

// }