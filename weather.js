document.addEventListener('DOMContentLoaded', () => {
    const loadingState = document.getElementById('loading-state');
    const weatherData = document.getElementById('weather-data');
    const locationBtn = document.getElementById('location-btn');

    // UI Elements
    const currentTemp = document.getElementById('current-temp');
    const currentIcon = document.getElementById('current-icon');
    const currentDesc = document.getElementById('current-desc');
    const humidityEl = document.getElementById('humidity');
    const windSpeedEl = document.getElementById('wind-speed');
    const rainChanceEl = document.getElementById('rain-chance');
    const currentDate = document.getElementById('current-date');
    const forecastList = document.getElementById('forecast-list');

    // Search elements
    const searchInput = document.getElementById('city-search');
    const searchBtn = document.getElementById('search-btn');

    // Initialize date
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    currentDate.textContent = new Date().toLocaleDateString('en-US', options);

    // Weather code mapping to FontAwesome icons and descriptions (WMO codes)
    const weatherMapping = {
        0: { icon: 'fa-sun', desc: { en: 'Clear sky', hi: 'साफ आसमान', mr: 'निरभ्र आकाश' }, color: '#f1c40f' },
        1: { icon: 'fa-cloud-sun', desc: { en: 'Mainly clear', hi: 'मुख्यतः साफ', mr: 'मुख्यतः निरभ्र' }, color: '#f39c12' },
        2: { icon: 'fa-cloud-sun', desc: { en: 'Partly cloudy', hi: 'आंशिक रूप से बादल', mr: 'अंशतः ढगाळ' }, color: '#95a5a6' },
        3: { icon: 'fa-cloud', desc: { en: 'Overcast', hi: 'बादल छाए रहेंगे', mr: 'ढगाळ' }, color: '#7f8c8d' },
        45: { icon: 'fa-smog', desc: { en: 'Fog', hi: 'कोहरा', mr: 'धुके' }, color: '#bdc3c7' },
        48: { icon: 'fa-smog', desc: { en: 'Depositing rime fog', hi: 'जमा देने वाला कोहरा', mr: 'गोठवणारे धुके' }, color: '#bdc3c7' },
        51: { icon: 'fa-cloud-rain', desc: { en: 'Light drizzle', hi: 'हल्की बूंदाबांदी', mr: 'हलकी रिमझिम' }, color: '#3498db' },
        53: { icon: 'fa-cloud-rain', desc: { en: 'Moderate drizzle', hi: 'मध्यम बूंदाबांदी', mr: 'मध्यम रिमझिम' }, color: '#3498db' },
        55: { icon: 'fa-cloud-showers-heavy', desc: { en: 'Dense drizzle', hi: 'घनी बूंदाबांदी', mr: 'दाट रिमझिम' }, color: '#2980b9' },
        61: { icon: 'fa-cloud-rain', desc: { en: 'Slight rain', hi: 'हल्की बारिश', mr: 'हलका पाऊस' }, color: '#3498db' },
        63: { icon: 'fa-cloud-rain', desc: { en: 'Moderate rain', hi: 'मध्यम बारिश', mr: 'मध्यम पाऊस' }, color: '#2980b9' },
        65: { icon: 'fa-cloud-showers-heavy', desc: { en: 'Heavy rain', hi: 'भारी बारिश', mr: 'मुसळधार पाऊस' }, color: '#2c3e50' },
        71: { icon: 'fa-snowflake', desc: { en: 'Slight snow', hi: 'हल्की बर्फबारी', mr: 'हलकी बर्फवृष्टी' }, color: '#ecf0f1' },
        73: { icon: 'fa-snowflake', desc: { en: 'Moderate snow', hi: 'मध्यम बर्फबारी', mr: 'मध्यम बर्फवृष्टी' }, color: '#ecf0f1' },
        75: { icon: 'fa-snowflake', desc: { en: 'Heavy snow', hi: 'भारी बर्फबारी', mr: 'मुसळधार बर्फवृष्टी' }, color: '#bdc3c7' },
        95: { icon: 'fa-cloud-bolt', desc: { en: 'Thunderstorm', hi: 'आंधी तूफान', mr: 'विजांचा कडकडाट' }, color: '#8e44ad' }
    };

    function getWeatherInfo(code) {
        return weatherMapping[code] || { icon: 'fa-cloud', desc: { en: 'Unknown', hi: 'अज्ञात', mr: 'अज्ञात' }, color: '#95a5a6' };
    }

    const daysDict = {
        'Sun': { hi: 'रवि', mr: 'रवि' },
        'Mon': { hi: 'सोम', mr: 'सोम' },
        'Tue': { hi: 'मंगल', mr: 'मंगळ' },
        'Wed': { hi: 'बुध', mr: 'बुध' },
        'Thu': { hi: 'गुरु', mr: 'गुरु' },
        'Fri': { hi: 'शुक्र', mr: 'शुक्र' },
        'Sat': { hi: 'शनि', mr: 'शनि' }
    };

    function getDayName(dateString, isToday = false) {
        const lang = localStorage.getItem('krishi_lang') || 'en';
        if (isToday) return lang === 'hi' ? 'आज' : (lang === 'mr' ? 'आज' : 'Today');

        const date = new Date(dateString);
        const enDay = date.toLocaleDateString('en-US', { weekday: 'short' });

        if (lang === 'en') return enDay;
        return daysDict[enDay] ? daysDict[enDay][lang] : enDay;
    }

    async function fetchWeatherData(lat, lon) {
        try {
            // Using OpenMeteo API (Free, no API key required)
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();
            updateUI(data);

            // Try to get city name via reverse geocoding
            fetchCityName(lat, lon);

        } catch (error) {
            console.error("Error fetching weather:", error);
            loadingState.innerHTML = `<p style="color: #e74c3c;">Failed to load weather data. Please try again.</p>`;
        }
    }

    async function fetchCityName(lat, lon) {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.county || data.address.state_district || "Your Location";
            document.getElementById('location-name').textContent = city;
        } catch (e) {
            console.log("Could not reverse geocode");
        }
    }

    function updateUI(data) {
        // Update Current Weather
        const lang = localStorage.getItem('krishi_lang') || 'en';
        const current = data.current;
        const weatherInfo = getWeatherInfo(current.weather_code);

        currentTemp.textContent = `${Math.round(current.temperature_2m)}°`;
        currentDesc.textContent = weatherInfo.desc[lang] || weatherInfo.desc.en;
        currentIcon.className = `fa-solid ${weatherInfo.icon} weather-main-icon`;

        humidityEl.textContent = `${current.relative_humidity_2m}%`;
        windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;

        // Predictability of rain using daily max probability for today
        const todayRainProb = data.daily.precipitation_probability_max[0] || 0;
        rainChanceEl.textContent = `${todayRainProb}%`;

        // Update Forecast
        forecastList.innerHTML = '';
        const daily = data.daily;

        // Loop through 7 days
        for (let i = 0; i < 7; i++) {
            const dayInfo = getWeatherInfo(daily.weather_code[i]);
            const item = document.createElement('div');
            item.className = 'forecast-item';

            item.innerHTML = `
                <div class="forecast-day">${getDayName(daily.time[i], i === 0)}</div>
                <i class="fa-solid ${dayInfo.icon} forecast-icon" style="color: ${dayInfo.color}"></i>
                <div class="forecast-temp">
                    <span class="temp-max">${Math.round(daily.temperature_2m_max[i])}°</span>
                    <span class="temp-min">${Math.round(daily.temperature_2m_min[i])}°</span>
                </div>
            `;
            forecastList.appendChild(item);
        }

        // Show data, hide loader
        loadingState.classList.add('hidden');
        weatherData.classList.remove('hidden');

        if (typeof window.applyTranslations === 'function') {
            window.applyTranslations(localStorage.getItem('krishi_lang') || 'en');
        }
    }

    function requestLocation() {
        loadingState.classList.remove('hidden');
        weatherData.classList.add('hidden');
        loadingState.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            <p>Getting your location and weather...</p>
        `;

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchWeatherData(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    console.error("Location access denied or failed", error);
                    // Fallback to a default location (e.g., New Delhi, India for Krishi AI context)
                    const defaultLat = 28.6139;
                    const defaultLon = 77.2090;
                    document.getElementById('location-name').textContent = "New Delhi (Default)";
                    fetchWeatherData(defaultLat, defaultLon);
                }
            );
        } else {
            // Geolocation not supported
            document.getElementById('location-name').textContent = "New Delhi (Default)";
            fetchWeatherData(28.6139, 77.2090);
        }
    }

    // Start
    requestLocation();

    // Allow manual refresh
    locationBtn.addEventListener('click', () => {
        requestLocation();
    });

    // Search Location logic
    searchBtn.addEventListener('click', async () => {
        const city = searchInput.value.trim();
        if (!city) return;

        loadingState.classList.remove('hidden');
        weatherData.classList.add('hidden');
        loadingState.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><p>Searching for ${city}...</p>`;

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = data[0].lat;
                const lon = data[0].lon;
                document.getElementById('location-name').textContent = data[0].name || city;
                await fetchWeatherData(lat, lon);
            } else {
                loadingState.innerHTML = `<p style="color: #e74c3c;">Location not found. Please try another name.</p>`;
            }
        } catch (error) {
            console.error("Geocoding Error:", error);
            loadingState.innerHTML = `<p style="color: #e74c3c;">Search failed. Try again.</p>`;
        }
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchBtn.click();
        }
    });
});
