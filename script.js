const API_KEY = "a6a25a4c5d083183d7142387b06778a2";

let weatherData = {};
let selectedDay = null;

function showTab(tab) {
  document
    .querySelectorAll(".tab")
    .forEach(t => t.classList.remove("active"));

  document
    .getElementById(tab)
    .classList.add("active");
}

function searchCity() {
  const city =
    document.getElementById("cityInput").value.trim();

  if (!city) return;

  getWeather(city);
}

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    if (!res.ok) throw new Error();

    const data = await res.json();

    document.getElementById("cityInput").value = data.name;

    renderToday(data);

    getForecast(city);

  } catch (e) {
    alert("City not found");
  }
}

function renderToday(data) {
  const icon = data.weather[0].icon;

  document.getElementById("todayWeather").innerHTML = `
    <h2>${data.name}</h2>

    <img
      src="https://openweathermap.org/img/wn/${icon}@4x.png"
      alt="${data.weather[0].description}"
    >

    <p>${data.weather[0].description}</p>

    <h1>${Math.round(data.main.temp)}°C</h1>

    <p>Feels like ${Math.round(data.main.feels_like)}°C</p>
  `;
}

async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
  );

  const data = await res.json();

  const days = {};

  data.list.forEach(item => {
    const day = item.dt_txt.split(" ")[0];

    if (!days[day]) days[day] = [];

    days[day].push(item);
  });

  weatherData = days;

  const keys = Object.keys(days).slice(0, 5);

  selectedDay = selectedDay || keys[0];

  renderDays(keys, days);

  renderHourly(days[selectedDay]);
}

function renderDays(keys, days) {
  const box = document.getElementById("days");

  box.innerHTML = "";

  keys.forEach(day => {
    const temp = Math.round(days[day][0].main.temp);
    const icon = days[day][0].weather[0].icon;

    box.innerHTML += `
      <div onclick="selectDay('${day}')">

        <img
          src="https://openweathermap.org/img/wn/${icon}@2x.png"
          alt=""
        >

        <b>${day}</b>

        <p>${temp}°C</p>

      </div>
    `;
  });
}

function selectDay(day) {
  selectedDay = day;

  renderHourly(weatherData[day]);
}

function renderHourly(list) {
  const box = document.getElementById("dayHourly");

  box.innerHTML = list.map(i => `
    <div>

      <p>${i.dt_txt.split(" ")[1].slice(0,5)}</p>

      <img
        src="https://openweathermap.org/img/wn/${i.weather[0].icon}@2x.png"
        alt=""
      >

      <p>${Math.round(i.main.temp)}°C</p>

      <p>${i.weather[0].main}</p>

    </div>
  `).join("");
}

navigator.geolocation.getCurrentPosition(async pos => {
  const { latitude, longitude } = pos.coords;

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
  );

  const data = await res.json();

  getWeather(data.name);
});
function setBackground() {

  const hour = new Date().getHours();

  let image = "";

  if (hour >= 6 && hour < 12) {
    image = "images/morning.jpg";
  }
  else if (hour >= 12 && hour < 18) {
    image = "images/day.jpg";
  }
  else if (hour >= 18 && hour < 21) {
    image = "images/evening.jpg";
  }
  else {
    image = "images/night.jpg";
  }

  document.body.style.backgroundImage =
    `linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.25)), url('${image}')`;
}

setBackground();