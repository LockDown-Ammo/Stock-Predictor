// const axios = require('axios');
// const cheerio = require('cheerio');

// const baseUrl = 'https://www.moneycontrol.com/news/tags/companies.html';

// const news = [];
// const scrapeData = async (page) => {
//   const url = `${baseUrl}/page-${page}/`;
//   try {
//     const response = await axios.get(url);
//     const html = response.data;
//     const $ = cheerio.load(html);
    
//     const liElements = $('li.clearfix');
    
//     const liArray = [];
//     liElements.each((index, element) => {
//       liArray.push($(element).text().trim().toLowerCase());
//     });
    
//     for (let i = 0; i < liArray.length; i++) {
//       if (liArray[i].includes("jsw")) {
//         news.push(liArray[i].replace(/ {2,}/g, ' - '));
//       }
//     }
//   } catch (error) {
//     console.log(`Error fetching and parsing data for page ${page}:`, error);
//   }
// };

// const promises = [];

// for (let i = 1; i <= 50; i++) {
//   promises.push(scrapeData(i));
// }

// // Wait for all promises to resolve
// Promise.all(promises)
//   .then(() => {
//     console.log( news );
//   })
//   .catch((error) => {
//     console.log('Error while scraping data:', error);
//   });
