import { config } from "dotenv";
config()

function formatData(innerArr: string[]): string[] {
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
}

export default async function getConfidence(rawNews: string) {
  const news = formatData(rawNews.split('*'));
  const confidence = await processRequests(news[1])
  return confidence;
}

async function processRequests(data: string) {
  const delayTime = 300;
  const sentimentValue = await sentimentWithDelay(data, delayTime);
  return sentimentValue;
}

async function sentimentWithDelay(data: string, delayTime: number) {
  const modelId = "cl_NDBChtr7";
  try {
    const response = await fetch(`https://api.monkeylearn.com/v3/classifiers/${modelId}/classify/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Token " + process.env.MONKEYLEARN_TOKEN,
      },
      body: JSON.stringify({ data: [data] }),
    });

    const result = await response.json();
    const confidence = result[0].classifications[0].confidence;
    let value: number;
    if (result[0].classifications[0].tag_name == "positive") {
      value = 1 - confidence * 0.5;
    }else if (result[0].classifications[0].tag_name == "negative"){
      value = confidence * 0.5;
    }else {
      value = 0.5
    }
    return value;
  } catch (error) {
    console.error("Error:", error);
    return 0;
  } finally {
    await new Promise((resolve) => setTimeout(resolve, delayTime));
  }
}
