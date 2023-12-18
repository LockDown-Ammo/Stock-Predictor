function splitNews(news: string[]): string[][] {
  return news.map(sentence => sentence.split('*'));
}
function formatData(arr: string[][]): string[][]{
  return arr.map(innerArr => {
    const timestamp = innerArr[0];
    const datePart = timestamp.split(',')[0];

    const capitalizedData = innerArr.map((item, index) => {
      if (index === 0) {
        return datePart.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
      } else {
        return item.trim().toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
      }
    });
    return capitalizedData;
  });
}
async function processRequests(data: string[][]) {
  const delayTime = 300;
  for (const text of data) {
    const sentimentValue = await sentimentWithDelay(text, delayTime);
    console.log(sentimentValue);
  }
}

async function sentimentWithDelay(data, delayTime) {
  const modelId = "cl_NDBChtr7";
  try {
    const response = await fetch(`https://api.monkeylearn.com/v3/classifiers/${modelId}/classify/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Token 3c1bf1e10351edda7def587aaab73696786434cc",
      },
      body: JSON.stringify({ data: [data] }),
    });

    const result = await response.json();
    console.log(result);

    const confidence = result[0].classifications[0].confidence;
    let value;
    if (result[0].classifications[0].tag_name == "positive") {
      value = 1 - confidence * 0.5;
    } else {
      value = confidence * 0.5;
    }

    console.log(value);
    return value;
  } catch (error) {
    console.error("Error:", error);
    return 0; // Returning a default value in case of an error
  } finally {
    // Adding a delay before the next API call
    await new Promise((resolve) => setTimeout(resolve, delayTime));
  }
}
