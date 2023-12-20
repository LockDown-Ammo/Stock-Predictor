const shortButton = document.getElementsByClassName('strategy-button')[0];
const longButton = document.getElementsByClassName('strategy-button2')[0];

shortButton.addEventListener('click', () => {
  shortButton.classList.add('active');
  longButton.classList.remove('active');
});

longButton.addEventListener('click', () => {
  longButton.classList.add('active');
  shortButton.classList.remove('active');
});

function createCard(type) {
  console.log(type);
  if (type == "short") {
    dataHeadingArray = ["Tata Motors", "Reliance"];
  }else{
    dataHeadingArray = ["TCS", "Mahindra", "L&T"];
  }
  document.getElementById("placeholdertxt").style.display = "none";
  const cardholder = document.createElement("div");
  cardholder.id = "cardContainer";
  cardholder.className = "card-container";
  const container = document.getElementById("wholeContainer");
  container.appendChild(cardholder);

  const cardContainer = document.getElementById("cardContainer");
  cardContainer.innerHTML = "";

  dataHeadingArray.forEach((headingText) => {
    const newCard = document.createElement("div");
    newCard.classList.add("card");

    newCard.innerHTML = `
      <h2>${headingText}</h2>
      <p>Other Data For filteration or whtever</p>
    `;
    newCard.style.cursor = "pointer"
    newCard.onclick = function() {
        console.log("Div clicked: " + headingText);
        window.location.href = 'http://127.0.0.1:5500/pages/workspace.html';
        
      };

    cardContainer.appendChild(newCard);
  });
}
