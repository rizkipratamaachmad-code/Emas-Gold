const API_KEY = "goldapi-ktrjsmlym6a9y-io"; 

let lastPrice = null;
let chart;
let priceHistory = [];
let timeLabels = [];

async function getGoldPrice() {
  try {
    const response = await fetch("https://www.goldapi.io/api/XAU/USD", {
      headers: {
        "x-access-token": API_KEY,
        "Content-Type": "application/json"
      }
    });

    const data = await response.json();
    const usd = data.price;

    const usdToIdr = 15500; // kurs manual (bisa diganti API kurs)
    const idr = usd * usdToIdr;

    updateUI(usd, idr);

  } catch (error) {
    console.error("Error:", error);
  }
}

function updateUI(usd, idr) {
  document.getElementById("loading").style.display = "none";
  document.getElementById("price-content").style.display = "block";

  document.getElementById("usd-price").innerText =
    "$" + usd.toLocaleString();

  document.getElementById("idr-price").innerText =
    "Rp " + Math.round(idr).toLocaleString();

  const indicator = document.getElementById("indicator");

  if (lastPrice !== null) {
    if (usd > lastPrice) {
      indicator.innerHTML = "📈 Naik";
      indicator.className = "green";
    } else if (usd < lastPrice) {
      indicator.innerHTML = "📉 Turun";
      indicator.className = "red";
    } else {
      indicator.innerHTML = "— Stabil";
      indicator.className = "";
    }
  }

  lastPrice = usd;

  updateGramPrices(idr);
  updateChart(usd);
}

function updateGramPrices(idrOunce) {
  const gramPrice = idrOunce / 31.1035;
  const grams = [1, 5, 10, 25, 50, 100];

  const container = document.getElementById("gram-container");
  container.innerHTML = "";

  grams.forEach(g => {
    const div = document.createElement("div");
    div.className = "gram-card";
    div.innerHTML = `
      <h3>${g} Gram</h3>
      <p>Rp ${Math.round(gramPrice * g).toLocaleString()}</p>
    `;
    container.appendChild(div);
  });
}

function initChart() {
  const ctx = document.getElementById("goldChart").getContext("2d");

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: timeLabels,
      datasets: [{
        label: "Gold Price (USD)",
        data: priceHistory,
        borderColor: "gold",
        backgroundColor: "rgba(255,215,0,0.2)",
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: { ticks: { color: "white" }},
        y: { ticks: { color: "white" }}
      },
      plugins: {
        legend: { labels: { color: "white" }}
      }
    }
  });
}

function updateChart(price) {
  const now = new Date().toLocaleTimeString();

  priceHistory.push(price);
  timeLabels.push(now);

  if (priceHistory.length > 10) {
    priceHistory.shift();
    timeLabels.shift();
  }

  chart.update();
}

function revealOnScroll(){
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach(r=>{
    if(r.getBoundingClientRect().top < window.innerHeight-100){
      r.classList.add("active");
    }
  });
}

window.addEventListener("scroll", revealOnScroll);

initChart();
getGoldPrice();
setInterval(getGoldPrice, 30000);