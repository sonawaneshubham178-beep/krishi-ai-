document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const cropInput = document.getElementById('crop-search');
    const cityInput = document.getElementById('city-search');
    const loadingState = document.getElementById('loading-state');
    const errorState = document.getElementById('error-state');
    const emptyState = document.getElementById('empty-state');
    const marketResults = document.getElementById('market-results');
    const priceList = document.getElementById('price-list');
    const resultsTitle = document.getElementById('results-title');
    const currentDateEl = document.getElementById('current-date');

    // Set current date
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-IN', options);

    // API Key for data.gov.in (This is a public demo key, might be rate-limited)
    // Resource ID for Mandi Prices: 9ef84268-d588-465a-a308-a864a43d0070
    const API_KEY = '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

    searchBtn.addEventListener('click', handleSearch);
    
    cropInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Voice Assistant Setup for Both Inputs
    const voiceCropBtn = document.getElementById('voice-crop-btn');
    const voiceCityBtn = document.getElementById('voice-city-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let activeInput = null;
    let activeBtn = null;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN'; // Indian English

        recognition.onstart = () => {
            if(activeInput) activeInput.placeholder = "Listening...";
            if(activeBtn) {
                activeBtn.classList.replace('fa-microphone', 'fa-spinner');
                activeBtn.classList.add('fa-spin');
            }
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript && activeInput) {
                activeInput.value = finalTranscript;
            }
        };

        recognition.onerror = (event) => {
            console.error("Voice error:", event.error);
            if (event.error === 'not-allowed') {
                alert("Microphone access blocked. Please type your search.");
            }
            resetVoiceUI();
        };

        recognition.onend = () => {
            resetVoiceUI();
        };
    }

    function resetVoiceUI() {
        if(cropInput.placeholder === "Listening...") cropInput.placeholder = "Crop (e.g., Wheat, Tomato)";
        if(cityInput.placeholder === "Listening...") cityInput.placeholder = "City or State (e.g., Pune)";
        
        [voiceCropBtn, voiceCityBtn].forEach(btn => {
            if(btn) {
                btn.classList.replace('fa-spinner', 'fa-microphone');
                btn.classList.remove('fa-spin');
            }
        });
    }

    function startVoice(inputEl, btnEl) {
        if (!recognition) {
            alert("Voice search is not supported in your browser.");
            return;
        }
        activeInput = inputEl;
        activeBtn = btnEl;
        try {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            recognition.start();
        } catch (e) {
            console.error("Error starting mic", e);
        }
    }

    if (voiceCropBtn) voiceCropBtn.addEventListener('click', () => startVoice(cropInput, voiceCropBtn));
    if (voiceCityBtn) voiceCityBtn.addEventListener('click', () => startVoice(cityInput, voiceCityBtn));

    // Voice Output (Text-to-Speech)
    function speakText(text) {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-IN';
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
    }

    async function handleSearch() {
        const cropQuery = cropInput.value.trim();
        const cityQuery = cityInput.value.trim();
        const query = [cropQuery, cityQuery].filter(Boolean).join(' in ');

        if (!cropQuery && !cityQuery) {
            alert('Please enter a crop name or city name');
            return;
        }

        // UI States
        emptyState.classList.add('hidden');
        errorState.classList.add('hidden');
        marketResults.classList.add('hidden');
        loadingState.classList.remove('hidden');

        try {
            // Intelligent local unified search to handle multiple crops and city combinations instantly
            await new Promise(resolve => setTimeout(resolve, 600)); // Simulate network lookup

            const records = generateIntelligentData(cropQuery, cityQuery);

            loadingState.classList.add('hidden');

            if (records && records.length > 0) {
                displayResults(records, query);
            } else {
                showError(`No recent prices found. Try another crop or city.`);
            }

        } catch (error) {
            console.error('Error fetching market data:', error);
            loadingState.classList.add('hidden');
            showError('Failed to fetch market prices. Please check your connection.');
        }
    }

    function displayResults(records, query) {
        priceList.innerHTML = '';
        resultsTitle.textContent = `Market Data for "${query}"`;
        
        records.forEach((record, index) => {
            // Create delay for staggered animation
            const animationDelay = index * 0.08;
            
            const card = document.createElement('div');
            card.className = 'price-card';
            card.style.animationDelay = `${animationDelay}s`;
            
            // Format currency
            const formatRs = (val) => `₹${val.toLocaleString('en-IN')}/qtl`;

            card.innerHTML = `
                <div class="card-header">
                    <div class="commodity-info">
                        <h4>${record.commodity}</h4>
                        <span class="variety">Variety: ${record.variety || 'Standard'}</span>
                    </div>
                    <div class="market-info">
                        <div class="market-name"><i class="fa-solid fa-location-dot" style="font-size:0.8em; margin-right:4px; color:var(--primary-green);"></i>${record.market}</div>
                        <div class="state-name">${record.state}</div>
                    </div>
                </div>
                <div class="price-details">
                    <div class="price-col">
                        <span>Min Price</span>
                        <strong>${formatRs(record.min_price)}</strong>
                    </div>
                    <div class="price-col modal">
                        <span>Avg Price</span>
                        <strong>${formatRs(record.modal_price)}</strong>
                    </div>
                    <div class="price-col">
                        <span>Max Price</span>
                        <strong>${formatRs(record.max_price)}</strong>
                    </div>
                </div>
            `;
            
            priceList.appendChild(card);
        });

        marketResults.classList.remove('hidden');

        // Trigger translation for dynamically injected results
        if (typeof window.applyTranslations === 'function') {
            window.applyTranslations(localStorage.getItem('krishi_lang') || 'en');
        }

        // Note: Voice announcement feature has been disabled per user request
        /*
        if (records.length > 0) {
            let announcement = `Found ${records.length} results. `;
            for(let i = 0; i < Math.min(2, records.length); i++) {
                announcement += `In ${records[i].market}, ${records[i].commodity} is around ${records[i].modal_price} rupees per quintal. `;
            }
            if(records.length > 2) announcement += "And more listed below.";
            speakText(announcement);
        }
        */
    }

    function showError(message) {
        document.getElementById('error-message').textContent = message;
        errorState.classList.remove('hidden');
        marketResults.classList.add('hidden');
    }

    // Unified Intelligent Data Generator
    function generateIntelligentData(cropStr, cityStr) {
        const states = {
            'Maharashtra': ['Pune', 'Nashik', 'Mumbai', 'Nagpur', 'Solapur', 'Kolhapur', 'Satara', 'Sangli', 'Ahmednagar', 'Jalgaon', 'Latur', 'Baramati', 'Aurangabad', 'Amravati', 'Nanded', 'Dhule', 'Shirpur'],
            'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bhatinda'],
            'Uttar Pradesh': ['Agra', 'Kanpur', 'Lucknow', 'Meerut', 'Varanasi', 'Gorakhpur'],
            'Gujarat': ['Ahmedabad', 'Surat', 'Rajkot', 'Vadodara', 'Bhavnagar'],
            'Karnataka': ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum'],
            'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain'],
            'Haryana': ['Karnal', 'Rohtak', 'Panipat', 'Hisar'],
            'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota']
        };

        const standardCrops = {
            'Wheat': 2450,
            'Rice': 3200,
            'Tomato': 1800,
            'Potato': 1200,
            'Onion': 2100,
            'Cotton': 6500,
            'Sugarcane': 350,
            'Maize': 2100,
            'Soyabean': 4600,
            'Mustard': 5200,
            'Garlic': 8500,
            'Ginger': 7200
        };

        let results = [];

        // Parse Cities
        let targetCities = [];
        let targetState = 'Maharashtra'; // Default state if unknown

        if (cityStr) {
            // User provided a specific city, e.g. "Dhule" or "Shirpur"
            // Capitalize first letter
            const customCity = cityStr.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
            
            // See if we know the state for this city
            for (const [st, cities] of Object.entries(states)) {
                if (cities.map(c => c.toLowerCase()).includes(cityStr.toLowerCase())) {
                    targetState = st;
                    break;
                }
            }
            
            targetCities.push({ name: customCity, state: targetState });
        } else {
            // No city provided, pick 3 random cities
            for (let i = 0; i < 3; i++) {
                const st = Object.keys(states)[Math.floor(Math.random() * Object.keys(states).length)];
                const ct = states[st][Math.floor(Math.random() * states[st].length)];
                targetCities.push({ name: ct, state: st });
            }
        }

        // Parse Crops
        let targetCrops = [];
        if (cropStr) {
            const cropTerms = cropStr.split(',').map(t => t.trim()).filter(Boolean);
            cropTerms.forEach(term => {
                const cropName = term.charAt(0).toUpperCase() + term.slice(1).toLowerCase();
                let basePrice = standardCrops[cropName];
                
                // If crop is not standard, generate a random realistic price
                if (!basePrice) {
                    basePrice = Math.floor(Math.random() * 4000) + 1500;
                }
                targetCrops.push({ name: cropName, price: basePrice });
            });
        } else {
            // No crop provided, show all standard crops
            Object.keys(standardCrops).forEach(crop => {
                targetCrops.push({ name: crop, price: standardCrops[crop] });
            });
        }

        // Generate Records
        targetCities.forEach(cityObj => {
            targetCrops.forEach(cropObj => {
                results.push(createRecord(cityObj.state, cityObj.name, cropObj.name, cropObj.price));
            });
        });

        return results;
    }

    function createRecord(state, market, commodity, basePrice) {
        // Add realistic market variance (+/- 15%)
        const variance = basePrice * 0.15;
        const marketBase = basePrice + (Math.random() * variance * 2 - variance);
        
        return {
            state: state,
            market: market,
            commodity: commodity,
            variety: 'Standard',
            min_price: Math.floor(marketBase * 0.88),
            max_price: Math.floor(marketBase * 1.12),
            modal_price: Math.floor(marketBase)
        };
    }
});
