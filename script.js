const API_KEY = "be7e1fc62e615c2bde67a09fe6683c5a";
const UNSPLASH_KEY = "YOUR_UNSPLASH_ACCESS_KEY"; // Get this from unsplash.com/developers

async function getWeatherData(city) {
    try {
        // 1. Fetch Current Weather (added &units=metric to avoid manual Kelvin math)
        const weatherRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`);
        
        if (!weatherRes.ok) throw new Error("City not found");
        const data = await weatherRes.json();

        // 2. Update Background based on City and Weather condition
        updateBackground(data.name, data.weather[0].main);

        // 3. Update UI
        document.getElementById('city').innerText = data.name;
        document.getElementById('temp').innerText = Math.round(data.main.temp);
        document.getElementById('description').innerText = data.weather[0].description;
        document.getElementById('humidity').innerText = data.main.humidity + "%";
        document.getElementById('wind').innerText = data.wind.speed + " km/h";
        document.getElementById('feels-like').innerText = Math.round(data.main.feels_like) + "°C";
        document.getElementById('visibility').innerText = (data.visibility / 1000) + " km";
        
        const iconCode = data.weather[0].icon;
        document.getElementById('weather-icon').src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

        // 4. Fetch 5-Day Forecast
        fetchForecast(city);
    } catch (err) {
        alert(err.message);
        console.error(err);
    }
}

async function updateBackground(city, condition) {
    const bgContainer = document.getElementById('bg-container');
    try {
        // Corrected: Using Unsplash API for images
        const photoRes = await fetch(`https://api.unsplash.com/photos/random?query=${city},${condition},landscape&client_id=${UNSPLASH_KEY}`);
        const photoData = await photoRes.json();
        bgContainer.style.backgroundImage = `url('${photoData.urls.regular}')`;
    } catch (err) {
        // Fallback color if Unsplash fails
        bgContainer.style.background = "linear-gradient(to bottom, #2c3e50, #000000)";
    }
}

async function fetchForecast(city) {
    try {
        const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`);
        const data = await res.json();
        
        const forecastContainer = document.getElementById('forecast-container');
        forecastContainer.innerHTML = ""; // Clear old data

        // The API returns data every 3 hours. We filter for one entry per day (12:00 PM).
        const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

        dailyData.forEach(day => {
            const date = new Date(day.dt * 1000).toLocaleDateString('en', {weekday: 'short'});
            forecastContainer.innerHTML += `
                <div class="forecast-item">
                    <p>${date}</p>
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" />
                    <p>${Math.round(day.main.temp)}°</p>
                </div>
            `;
        });
    } catch (err) {
        console.error("Forecast error:", err);
    }
}

// Event Listeners
document.getElementById('search-btn').addEventListener('click', () => {
    const city = document.getElementById('city-input').value;
    if(city) getWeatherData(city);
});

// Initial load
getWeatherData("Mumbai");