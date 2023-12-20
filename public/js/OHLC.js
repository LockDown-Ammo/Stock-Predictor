function splitNews(sentences) {
  const splitNews = sentences.map((sentence) => sentence.split("*"));
  return splitNews;
}
function formatData(arr) {
  return arr.map((innerArr) => {
    const timestamp = innerArr[0]; // Extract timestamp from inner array
    const datePart = timestamp.split(",")[0];

    const capitalizedData = innerArr.map((item, index) => {
      if (index === 0) {
        return datePart
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase());
      } else {
        return item
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase());
      }
    });

    return capitalizedData;
  });
}

async function fetchData() {
  const sym = document.getElementById("Symbol_search").value;
  const res = await fetch(`/data/${sym}/quote?range=6y&interval=1d`);
  let data = await res.json();
  const roundToDecimal = (number) => {
    return Number(Number(number).toFixed(3));
  };
  const rawData = data.data.map((obj) => {
    const [time, { open, close, high, low, volume }] = Object.entries(obj)[0];
    return [
      time.split(",")[0],
      roundToDecimal(open),
      roundToDecimal(close),
      roundToDecimal(low),
      roundToDecimal(high),
      volume,
    ];
  });
  return rawData;
}

async function fetchIndicator(indi) {
  const sym = document.getElementById("Symbol_search").value;
  const res = await fetch(`/data/${sym}/LONG/indicators/${indi}`);
  let files = await res.json();
  const roundToDecimal = (number) => {
    return Number(Number(number).toFixed(3));
  };
  const allindicatorfiles = [];
  if (indi != "BollingerBands") {
    for (let file of files) {
      const res = await fetch(`/data/${sym}/LONG/indicators/${indi}/${file}`);
      const data = await res.json();
      var rawIndicator = Object.entries(data).map(([time, value]) => [
        time.split(",")[0],
        roundToDecimal(value),
      ]);
      allindicatorfiles.push(rawIndicator);
      plotIndicator(rawIndicator, file);
    }
  } else {
    const allLines = [];
    const res = await fetch(
      `/data/${sym}/LONG/indicators/${indi}/bollingerBands`
    );
    const data = await res.json();
    const upperArray = Object.entries(data).map(([time, value]) => [
      time.split(",")[0],
      roundToDecimal(value.upper),
    ]);
    allLines.push(upperArray);
    const middleArray = Object.entries(data).map(([time, value]) => [
      time.split(",")[0],
      roundToDecimal(value.middle),
    ]);
    allLines.push(middleArray);
    const lowerArray = Object.entries(data).map(([time, value]) => [
      time.split(",")[0],
      roundToDecimal(value.lower),
    ]);
    allLines.push(lowerArray);
    plotIndicator(allLines, "bollingerBands");
  }
}

async function fetchNews() {
  const sym = document.getElementById("Symbol_search").value;
  const res = await fetch(`/data/${sym}/news`);
  const data = await res.json();
  const news = data.map((v) => v.news);
  const confidence = data.map((v) => v.confidence);
  rawdata = formatData(splitNews(news));
  return { news: rawdata, confidence: confidence };
}
async function fetchSignal() {
  const sym = document.getElementById("Symbol_search").value;
  const res = await fetch(`/data/${sym}/signal`);
  const data = await res.json();
  const score = data.BUY - data.SELL;

  if (score < -2) return 10;
  if (score < 0) return 20;
  if (score == 0) return 50;
  if(score <= 2) return 70;
  if(score > 2) return 90;
  // const percentage =
  //   50 +
  //   ((data.BUY - data.SELL) / (data.SELL + data.BUY + data.NEUTRAL / 2)) * 50;
  // return percentage;
}
