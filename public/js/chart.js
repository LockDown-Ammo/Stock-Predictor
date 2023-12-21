//["2004-01-02",10452.74,10409.85,10367.41,10554.96,168890000]
var option, datesInRange;
var indicatorlist = {
  "Accumulation Distribution": "AD",
  "Average True Range": "atr",
  "Bollinger Bands": "bollingerBands",
  "Daily Exponential MA": "dema",
  "Exponential MA": "ema",
  MACD: "macd",
  "On-Balance Volume": "OBV",
  RSI: "rsi",
  "Volume-Weighted Average Price": "VWAP",
  Supertrend: "supertrend",
};
function addPointer(data) {
  const pointer = document.createElement("div");
  pointer.classList.add("pointer", "dynamic-pointer");
  pointer.style.borderBottom = "8px solid #53b1f4";
  pointer.style.width = "8px";
  pointer.style.height = "10px";
  pointer.style.left = data + "%";
  const existingPointers = document.querySelectorAll(".dynamic-pointer");
  existingPointers.forEach((elem) => elem.remove());
  const colorBar = document.getElementById("colorBar");
  colorBar.appendChild(pointer);
}
function destroyindicator(indicatorid) {
  console.log(option);
  const indexToRemove = option.series.findIndex(
    (obj) => obj.name === indicatorid
  );
  option.grid.pop();
  option.xAxis.splice(indexToRemove, 1);
  option.yAxis.splice(indexToRemove, 1);
  option.dataZoom.splice(indexToRemove, 1);
  option.series.splice(indexToRemove, 1);

  option.xAxis.forEach((xAxis) => {
    if (xAxis.gridIndex > indexToRemove) {
      xAxis.gridIndex--;
    }
  });
  option.yAxis.forEach((yAxis) => {
    if (yAxis.gridIndex > indexToRemove) {
      yAxis.gridIndex--;
    }
  });
  option.series.forEach((series) => {
    if (series.xAxisIndex > indexToRemove) {
      series.xAxisIndex--;
    }
    if (series.yAxisIndex > indexToRemove) {
      series.yAxisIndex--;
    }
  });
  return option;
}
function interval_management(date, interval) {
  if (interval == "Weekly") {
    return new Date(date.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (interval == "Month") {
    return new Date(
      date.getFullYear(),
      date.getMonth() - 1,
      Math.min(
        date.getDate(),
        new Date(date.getFullYear(), date.getMonth(), 0).getDate()
      )
    );
  } else if (interval == "3-Month") {
    return new Date(
      date.getFullYear(),
      date.getMonth() - 3,
      Math.min(
        date.getDate(),
        new Date(date.getFullYear(), date.getMonth(), 0).getDate()
      )
    );
  } else if (interval == "6-Month") {
    return new Date(
      date.getFullYear(),
      date.getMonth() - 6,
      Math.min(
        date.getDate(),
        new Date(date.getFullYear(), date.getMonth(), 0).getDate()
      )
    );
  } else if (interval == "Year") {
    return new Date(date.getFullYear() - 1, date.getMonth(), date.getDate());
  }
}
async function sub() {
  const newscontainer = document.getElementById("news");
  while(newscontainer.firstChild) {
    newscontainer.removeChild(newscontainer.firstChild);
  }
  const interval = document.getElementById("selected_interval").textContent;
  document.getElementById("indicators_btn").style.display = "block";
  var chartDom = document.getElementById("Chart");
  var myChart = echarts.init(chartDom);
  const upColor = "#00da3c";
  const downColor = "#ec0000";
  addPointer(await fetchSignal());
  function splitData(rawData) {
    let categoryData = [];
    let values = [];
    let volumes = [];
    let vStyle = [];
    for (let i = 0; i < rawData.length; i++) {
      categoryData.push(rawData[i][0]);
      values.push(rawData[i]);
      volumes.push([i, rawData[i][5], rawData[i][1] > rawData[i][2] ? 1 : -1]);
      vStyle.push(
        rawData[i][1] > rawData[i][2]
          ? {
              value: rawData[i][5],
              itemStyle: {
                color: downColor,
              },
            }
          : {
              value: rawData[i][5],
              itemStyle: {
                color: upColor,
              },
            }
      );
    }
    return {
      categoryData: categoryData,
      values: values,
      volumes: volumes,
      volumesStyle: vStyle,
    };
  }
  function calculateMA(dayCount, data) {
    var result = [];
    for (var i = 0, len = data.values.length; i < len; i++) {
      if (i < dayCount) {
        result.push("-");
        continue;
      }
      var sum = 0;
      for (var j = 0; j < dayCount; j++) {
        sum += data.values[i - j][1];
      }
      result.push(+(sum / dayCount).toFixed(3));
    }
    return result;
  }
  const rawData = await fetchData();
  var data = splitData(rawData);
  const dates = rawData.map((item) => moment(item[0], "DD/MM/YYYY").toDate());
  var startDate, endDate;
  endDate = dates[dates.length - 1];
  startDate = interval_management(endDate, interval);
  datesInRange = dates.filter((date) => {
    let currentDate = date;
    return currentDate >= startDate && currentDate <= endDate;
  });
  const dataInRange = [];
  const volumeInRange = [];
  for (let i = 0; i < datesInRange.length; i++) {
    dataInRange.push(data.values[dates.indexOf(datesInRange[i])].slice(1));
    volumeInRange.push(data.volumesStyle[dates.indexOf(datesInRange[i])]);
  }
  //datesInRange = datesInRange;
  myChart.setOption(
    (option = {
      animation: false,
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
        },
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 10,
        textStyle: {
          color: "#000",
        },
        position: function (pos, params, el, elRect, size) {
          const obj = {
            top: 10,
          };
          obj[["left", "right"][+(pos[0] < size.viewSize[0] / 2)]] = 30;
          return obj;
        },
        // extraCssText: 'width: 170px'
      },
      axisPointer: {
        link: [
          {
            xAxisIndex: "all",
          },
        ],
        label: {
          backgroundColor: "#777",
        },
      },
      visualMap: {
        show: false,
        seriesIndex: 5,
        dimension: 2,
        pieces: [
          {
            value: 1,
            color: downColor,
          },
          {
            value: -1,
            color: upColor,
          },
        ],
      },
      legend: {},
      grid: [
        {
          left: "10%",
          right: "8%",
          top: "30px",
          height: "350px",
        },
        {
          left: "10%",
          right: "8%",
          top: "400px",
          height: "90px",
        },
      ],
      xAxis: [
        {
          type: "category",
          data: datesInRange.map((date) => date.toLocaleDateString()),
          boundaryGap: true,
          axisLine: { onZero: false },
          splitLine: { show: false },
          min: "dataMin",
          max: "dataMax",
          axisPointer: {
            z: 100,
          },
        },
        {
          type: "category",
          gridIndex: 1,
          data: datesInRange.map((date) => date.toLocaleDateString()),
          boundaryGap: true,
          axisLine: { onZero: false },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          min: "dataMin",
          max: "dataMax",
        },
      ],
      yAxis: [
        {
          scale: true,
          splitArea: {
            show: true,
          },
        },
        {
          scale: true,
          gridIndex: 1,
          splitNumber: 2,
          axisLabel: { show: false, interval: 50 },
          axisLine: { show: false },
          axisTick: { show: false },
          splitLine: { show: false },
        },
      ],
      dataZoom: [
        {
          type: "inside",
          xAxisIndex: [0, 1],
          start: 0,
          end: 90,
        },
        {
          show: false,
          xAxisIndex: [0, 1],
          type: "slider",
          top: "85%",
          start: 0,
          end: 100,
        },
        {
          type: "inside",
        },
      ],
      series: [
        {
          name: "OHLC",
          type: "candlestick",
          data: dataInRange,
          itemStyle: {
            color: upColor,
            color0: downColor,
            borderColor: undefined,
            borderColor0: undefined,
          },
        },
        {
          name: "Volume",
          type: "bar",
          xAxisIndex: 1,
          yAxisIndex: 1,
          data: volumeInRange,
          barwidth: 30,
        },
      ],
    }),
    true
  );
  option && myChart.setOption(option);

  window.addEventListener("resize", function () {
    myChart.resize();
  });
  // #region News
  const { news, confidence } = await fetchNews();
  const news_con = document.getElementById("news-container");

  news_con.style.display = "block";
  const card = document.getElementById("news");
  let headlineArray = [];
  for (let i = 0; i < news.length; i++) {
    const featurecard = document.createElement("div");
    featurecard.className =
      "feature-card2-feature-card feature-card2-root-class-name1";
    const gaugecard = document.createElement("div");
    gaugecard.className = "gauge";
    const fcc = document.createElement("div");
    fcc.className = "feature-card2-container";
    fcc.style.flex = "1";
    const headline = document.createElement("h2");
    headline.className = "feature-card2-text";
    headline.textContent = news[i][1];
    const des = document.createElement("span");
    des.textContent = news[i][2];
    const content = document.createElement("div");
    content.className = "content";

    content.style.width = "900px";
    featurecard.style.display = "flex";
    featurecard.style.flexDirection = "row";
    featurecard.style.width = "1720px";
    featurecard.style.marginTop = "20px";
    gaugecard.style.width = "425px";
    gaugecard.style.height = "250px";
    gaugecard.style.marginLeft = "10px";
    gaugecard.style.marginTop = "-80px";
    gaugecard.style.display = "inline-block";
    gaugecard.id = "gaugeChart-" + i;

    fcc.appendChild(headline);
    content.appendChild(fcc);
    content.appendChild(des);
    featurecard.appendChild(content);
    featurecard.appendChild(gaugecard);

    card.appendChild(featurecard);
    gaugenews(gaugecard.id, confidence[i]);
    // #endregion
  }
}
function plotIndicator(data, id) {
  var chartDom = document.getElementById("Chart");
  var myChart = echarts.init(chartDom);
  const dataInRange = [];
  let dates = data.map((item) =>
    moment(item[0], "DD/MM/YYYY").toDate().toLocaleDateString()
  );
  if (id == "bollingerBands") {
    for (let i = 0; i < data.length; i++) {
      dates[i] = [];
      dates[i] = data[i].map((item) =>
        moment(item[0], "DD/MM/YYYY").toDate().toLocaleDateString()
      );
    }
  }
  for (let i = 0; i < datesInRange.length; i++) {
    if (id != "bollingerBands")
      dataInRange.push(
        data[dates.indexOf(datesInRange[i].toLocaleDateString())][1]
      );
    else {
      for (let j = 0; j < data.length; j++) {
        if (i == 0) dataInRange[j] = [];
        dataInRange[j].push(
          data[j][dates[j].indexOf(datesInRange[i].toLocaleDateString())][1]
        );
      }
    }
  }
  if (id == "ema200" || id == "ema50" || id == "dema50" || id == "dema200") {
    option.series.push({
      name: id,
      type: "line",
      xAxisIndex: 0,
      yAxisIndex: 0,
      data: dataInRange,
      symbol: "none",
    });
  } else if (
    id == "rsi" ||
    id == "AD" ||
    id == "atr" ||
    id == "OBV" ||
    id == "VWAP"
  ) {
    const chart = document.getElementById("Chart");
    chart.children[0].style.position = null;
    const element = document.querySelector(".workspace-hero");
    const canvas = element.querySelector("canvas");
    const style = window.getComputedStyle(element);
    chart.style.height = parseInt(style.getPropertyValue("height")) + 70 + "px";
    canvas.style.height = chart.style.height;
    canvas.width += 0;
    option.xAxis.push({
      name: id,
      type: "category",
      data: datesInRange.map((date) => date.toLocaleDateString()),
      boundaryGap: true,
      axisLine: { onZero: false },
      splitLine: { show: false },
      min: "dataMin",
      max: "dataMax",
      axisPointer: {
        z: 100,
      },
      gridIndex: option.grid.length,
    });
    option.yAxis.push({
      scale: true,
      splitArea: {
        show: true,
      },
      gridIndex: option.grid.length,
    });
    dataZoom = option.dataZoom;
    (zoom = {
      scale: true,
      splitArea: {
        show: true,
      },
      type: "inside",
      xAxisIndex: option.xAxis.map((val, index) => index),
      start: 0,
      end: 90,
    }),
      option.dataZoom.push(zoom);
    option.series.push({
      name: id,
      type: "line",
      xAxisIndex: option.grid.length,
      yAxisIndex: option.grid.length,
      data: dataInRange,
      symbol: "none",
    });
    option.legend = {
      bottom: 10,
      left: "center",
      data: [
        id.replace(/([A-Z])(?=[A-Z][a-z])|([a-z])(?=[A-Z])/g, "$1$2 ").trim().replace(/^\w/g, (c) => c.toUpperCase()),
      ],
    };
    option.grid.push({
      left: "10%",
      right: "8%",
      top: parseInt(style.getPropertyValue("height")) - 160 + "px",
      height: "70px",
    });
  } else if (id == "macdLine" || id == "signalLine") {
    //macd
    const chart = document.getElementById("Chart");
    chart.children[0].style.position = null;
    const element = document.querySelector(".workspace-hero");
    const canvas = element.querySelector("canvas");
    const style = window.getComputedStyle(element);
    if (id == "macdLine") {
      chart.style.height =
        parseInt(style.getPropertyValue("height")) + 70 + "px";
    }
    canvas.style.height = chart.style.height;
    canvas.width += 0;
    if (id == "macdLine") {
      option.xAxis.push({
        type: "category",
        data: datesInRange.map((date) => date.toLocaleDateString()),
        boundaryGap: true,
        axisLine: { onZero: false },
        splitLine: { show: false },
        min: "dataMin",
        max: "dataMax",
        axisPointer: {
          z: 100,
        },
        gridIndex: option.grid.length,
      });

      option.yAxis.push({
        scale: true,
        splitArea: {
          show: true,
        },
        gridIndex: option.grid.length,
      });
      dataZoom = option.dataZoom;
      (zoom = {
        scale: true,
        splitArea: {
          show: true,
        },
        type: "inside",
        xAxisIndex: option.xAxis.map((val, index) => index),
        start: 0,
        end: 90,
      }),
        option.dataZoom.push(zoom);
      // option.dataZoom = option.dataZoom.slice(0, dataZoom.length - 1).concat(zoom, option.dataZoom.slice(-1));
      option.series.push({
        name: "MACD",
        type: "line",
        xAxisIndex: option.grid.length,
        yAxisIndex: option.grid.length,
        markLine: {
          data: [
            {
              yAxis: 0,
              lineStyle: {
                color: "red",
                width: 1,
                type: "solid",
                arrow: "none",
              },
              label: {
                show: true,
              },
            },
          ],
        },
        data: dataInRange,
        symbol: "none",
      });
      option.grid.push({
        left: "10%",
        right: "8%",
        top: parseInt(style.getPropertyValue("height")) - 160 + "px",
        height: "50px",
      });
    } else if (id == "signalLine") {
      option.xAxis.push({
        type: "category",
        data: datesInRange.map((date) => date.toLocaleDateString()),
        boundaryGap: true,
        axisLine: { onZero: false },
        splitLine: { show: false },
        min: "dataMin",
        max: "dataMax",
        axisPointer: {
          z: 100,
        },
        gridIndex: option.grid.length - 1,
      });

      option.yAxis.push({
        scale: true,
        splitArea: {
          show: true,
        },
        gridIndex: option.grid.length - 1,
      });
      option.series.push({
        name: "Signal",
        type: "line",
        xAxisIndex: option.grid.length - 1,
        yAxisIndex: option.grid.length - 1,
        data: dataInRange,
        symbol: "none",
      });
      option.grid.push({
        left: "10%",
        right: "8%",
        top: parseInt(style.getPropertyValue("height")) - 160 + "px",
        height: "50px",
      });
    }
  } else if (id == "bollingerBands") {
    for (let i = 0; i < dataInRange.length; i++) {
      option.series.push({
        name: id,
        type: "line",
        xAxisIndex: 0,
        yAxisIndex: 0,
        data: dataInRange[i],
        color: "orange",
        symbol: "none",
      });
      if (i == 0) {
        option.series[option.series.length - 1].areaStyle = {
          color: "rgb(255,127,80, 0.3)",
        };
      } else if (i == 2) {
        option.series[option.series.length - 1].areaStyle = {
          color: "rgb(243, 243, 243)",
          opacity: 1,
        };
      }
    }
  } else if (id == "supertrend") {
    const mappedData = dataInRange.map((v, i) => ({
      value: Math.abs(v),
      dataIndex: i,
    }));
    const upTrendData = mappedData.filter((v, i) => dataInRange[i] > 0);
    const downTrendData = mappedData.filter((v, i) => dataInRange[i] < 0);
    for (let i = 0, data = []; i < dataInRange.length; i++) {
      data.push([i, Math.abs(dataInRange[i])]);
      if (
        dataInRange[i] * dataInRange[i - 1] < 0 ||
        i == dataInRange.length - 1
      ) {
        option.series.push({
          name: id,
          type: "line",
          xAxisIndex: 0,
          yAxisIndex: 0,
          data: data,
          color: dataInRange[i - 1] > 0 ? "#018c28" : "#b80404",
        });
        data = [[i, Math.abs(dataInRange[i])]];
      }
    }
  }
  console.log(option);
  option && myChart.setOption(option);
}
function removeIndicator(data) {
  var chartDom = document.getElementById("Chart");
  var myChart = echarts.init(chartDom);
  const indicatortoclose = data.replace(" close", "");
  const indicatorid = indicatorlist[indicatortoclose];
  const indidArray = option.series.map((ind) => ind.name);
  if (
    indicatorid == "ema" ||
    indicatorid == "dema" ||
    indicatorid == "bollingerBands" ||
    indicatorid == "VWAP" ||
    indicatorid == "supertrend"
  ) {
    const positions = indidArray.reduce((acc, str, index) => {
      const regexPattern = new RegExp(`^${indicatorid}\\d*$`);
      if (regexPattern.test(str)) {
        acc.push(index);
      }
      return acc;
    }, []);
    option.series.splice(positions[0], positions.length);
  } else if (
    indicatorid == "rsi" ||
    indicatorid == "AD" ||
    indicatorid == "OBV" ||
    indicatorid == "macd"
  ) {
    const chart = document.getElementById("Chart");
    const element = document.querySelector(".workspace-hero");
    const canvas = element.querySelector("canvas");
    const style = window.getComputedStyle(element);
    chart.style.height = parseInt(style.getPropertyValue("height")) - 70 + "px";
    if (indicatorid != "macd") {
      destroyindicator(indicatorid);
    } else if (indicatorid == "macd") {
      destroyindicator("MACD");
      destroyindicator("Signal");
    }
    canvas.width += 0;
  }
  myChart.setOption(option, true);
}
