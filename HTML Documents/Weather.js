const API_KEY = "1a1186a080a2fd74e049f30899d812bc";
const LAT = 44.6365; 
const LON = -123.1059;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

// HTML elements
const locationElement = document.getElementById("location");
const dateElement = document.getElementById("date");
const tempElement = document.getElementById("temp");
const conditionsElement = document.getElementById("conditions");
const weatherIcon = document.getElementById("weather-icon");
const forecastElement = document.getElementById("forecast");

document.addEventListener("DOMContentLoaded", () => {
    updateDateTime();
    getWeather();
});

function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    };
    dateElement.textContent = now.toLocaleDateString("en-US", options);
}

async function getWeather() {
    try {
        const currentResponse = await fetch(
            `${BASE_URL}/weather?lat=${LAT}&lon=${LON}&units=imperial&appid=${API_KEY}`
        );
        const currentData = await currentResponse.json();

        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?lat=${LAT}&lon=${LON}&units=imperial&appid=${API_KEY}`
        );
        const forecastData = await forecastResponse.json();

        updateWeatherUI(currentData, forecastData);

    } catch (error) {
        console.error("Weather API error:", error);
    }
}

function updateWeatherUI(current, forecast) {

    //locationElement.textContent = `${current.name}, ${current.sys.country}`;
    tempElement.textContent = `${Math.round(current.main.temp)}°F`;
    conditionsElement.textContent = current.weather[0].description;

    // CORRECT WEATHER ICON
    weatherIcon.src = `https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`;

    // Forecast
    forecastElement.innerHTML = "";
    for (let i = 0; i < forecast.list.length; i += 8) {
        const f = forecast.list[i];
        const date = new Date(f.dt * 1000);

        const div = document.createElement("div");
        div.classList.add("forecast-day");

        div.innerHTML = `
            <div>${date.toLocaleDateString("en-US", { weekday: "short" })}</div>
            <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}.png">
            <div>${Math.round(f.main.temp)}°F</div>
        `;

        forecastElement.appendChild(div);
    }
}
