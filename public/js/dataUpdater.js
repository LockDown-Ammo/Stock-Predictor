const symbols = [
  "ASIANPAINT.NS",
  "AXISBANK.NS",
  "BHARTIARTL.NS",
  "HDFCBANK.NS",
  "RELIANCE.NS",
  "INFY.NS",
  "TCS.NS",
  "LT.NS",
  "M&M.NS",
  "TATAMOTORS.NS",
  "SBIN.NS",
  "BAJAJ-AUTO.NS",
  "BAJFINANCE.NS",
  "MARUTI.NS",
  "ONGC.NS",
  "NTPC.NS",
  "TATASTEEL.NS",
  "JSWSTEEL.NS",
  "HCLTECH.NS",
  "HINDUNILVR.NS",
];
var myHeaders = new Headers();
myHeaders.append("Content-Type", "application/json");

var raw = JSON.stringify({
  "symbols": symbols
});

var requestOptions = {
  method: 'POST',
  headers: myHeaders,
  body: raw,
  redirect: 'follow'
};


async function update() {
  const data = await fetch("/data/refreshData", requestOptions)
  console.log(await data.json());
}

setInterval(update, 60*60*1000)
