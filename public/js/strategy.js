const shortButton = document.getElementsByClassName("strategy-button")[0];
const longButton = document.getElementsByClassName("strategy-button2")[0];

const symbolName = [
  { name: "Asian Paints", symbol: "ASIANPAINT.NS" },
  { name: "Axis Bank", symbol: "AXISBANK.NS" },
  { name: "Bharti Airtel", symbol: "BHARTIARTL.NS" },
  { name: "HDFC Bank", symbol: "HDFCBANK.NS" },
  { name: "Reliance Industries", symbol: "RELIANCE.NS" },
  { name: "Infosys", symbol: "INFY.NS" },
  { name: "Tata Consultancy Services", symbol: "TCS.NS" },
  { name: "Larsen&Turbo", symbol: "LT.NS" },
  { name: "Mahindra and Mahindra", symbol: "M&M.NS" },
  { name: "Tata Motors  ", symbol: "TATAMOTORS.NS" },
  { name: "State Bank Of India", symbol: "SBIN.NS" },
  { name: "Bajaj Auto", symbol: "BAJAJ-AUTO.NS" },
  { name: "Bajaj Finance", symbol: "BAJFINANCE.NS" },
  { name: "Maruti Suzuki", symbol: "MARUTI.NS" },
  { name: "Oil & Natural Gas Corporation", symbol: "ONGC.NS" },
  { name: "National Thermal Power Corporation ", symbol: "NTPC.NS" },
  { name: "Tata Steel", symbol: "TATASTEEL.NS" },
  { name: "JSW Steel", symbol: "JSWSTEEL.NS" },
  { name: "HCL Tech", symbol: "HCLTECH.NS" },
  { name: "Hindustan Unilever", symbol: "HINDUNILVR.NS" },
];

shortButton.addEventListener("click", () => {
  shortButton.classList.add("active");
  longButton.classList.remove("active");
});

longButton.addEventListener("click", () => {
  longButton.classList.add("active");
  shortButton.classList.remove("active");
});

async function createCard(type) {
  console.log(type);
  const data = (await (await fetch("/data/" + type.toUpperCase())).json()).data;
  const dataHeadingArray = data.map(
    (obj) => symbolName.find((o) => o.symbol == obj.symbol).name
  );
  const dataSymbolArray = data.map(obj => obj.symbol)
  const profiles = data.map((obj) => obj.profile);

  document.getElementById("placeholdertxt").style.display = "none";
  const cardholder = document.createElement("div");
  cardholder.id = "cardContainer";
  cardholder.className = "card-container";
  const container = document.getElementById("wholeContainer");
  container.appendChild(cardholder);

  const cardContainer = document.getElementById("cardContainer");
  cardContainer.innerHTML = "";

  dataHeadingArray.forEach((headingText, index) => {
    const newCard = document.createElement("div");
    newCard.classList.add("card");
    newCard.id=(dataSymbolArray[index])
    
    let text = "";
    Object.keys(profiles[index]).forEach((property) => {
      if (profiles[index][property]) {
        text +=
          "<p>" +
          property
            .replace(/([A-Z])(?=[A-Z][a-z])|([a-z])(?=[A-Z])/g, "$1$2 ")
            .trim()
            .replace(/^\w/g, (c) => c.toUpperCase()) +
          ": " +
          profiles[index][property] +
          "</p>";
      }
    });

    newCard.innerHTML = `
      <h2>${headingText}</h2>
      ${text}`;
    newCard.style.cursor = "pointer";
    newCard.onclick = function () {
      // autofill(this.id)
      console.log("Div clicked: " + headingText);
      window.location.href = `/app/workspace.html?sym=${this.id}`;
    };
    cardContainer.appendChild(newCard);
  });
}
