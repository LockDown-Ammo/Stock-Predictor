async function gaugenews(id, value) {
  var gaugeDom = document.getElementById(id);
  var chart = echarts.init(gaugeDom);
  var option;
  option = {
    series: [
      {
        type: "gauge",
        startAngle: 180,
        endAngle: 0,
        center: ["50%", "75%"],
        radius: "90%",
        min: 0,
        max: 1,
        splitNumber: 12,
        axisLine: {
          lineStyle: {
            width: 6,
            color: [
              [0.25, "#FF6E76"],
              [0.5, "#FDDD60"],
              [0.75, "#58D9F9"],
              [1, "#7CFFB2"],
            ],
          },
        },
        pointer: {
          icon: "path://M12.8,0.7l12,40.1H0.7L12.8,0.7z",
          length: "12%",
          width: 20,
          offsetCenter: [0, "-60%"],
          itemStyle: {
            color: "auto",
          },
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: "auto",
            width: 2,
          },
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: "auto",
            width: 3,
          },
        },
        axisLabel: {
          formatter: function (value) {
            return "";
          },
        },
        title: {
          offsetCenter: [0, "-10%"],
          fontSize: 15,
        },
        detail: {
          fontSize: 20,
          offsetCenter: [0, "-35%"],
          valueAnimation: true,
          formatter: function (value) {
            return Math.round(value * 100) + "";
          },
          color: "inherit",
        },
        data: [
          {
            value: value,
            name: "Sentiment",
          },
        ],
      },
    ],
  };
  option && chart.setOption(option);
}