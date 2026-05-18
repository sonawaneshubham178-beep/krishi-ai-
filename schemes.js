document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const searchInput = document.getElementById('scheme-search');
    const typeFilters = document.querySelectorAll('.filter-btn');
    const categoryFilters = document.querySelectorAll('.cat-btn');
    const schemesList = document.getElementById('schemes-list');
    const emptyState = document.getElementById('empty-state');
    
    // Modal Elements
    const modal = document.getElementById('scheme-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalType = document.getElementById('modal-type');
    const modalTitle = document.getElementById('modal-title');
    const modalCategory = document.getElementById('modal-category');
    const modalDesc = document.getElementById('modal-desc');
    const modalEligibility = document.getElementById('modal-eligibility');
    const modalBenefits = document.getElementById('modal-benefits');
    const modalSteps = document.getElementById('modal-steps');
    const modalLink = document.getElementById('modal-link');

    // Current State
    let currentType = 'all'; 
    let currentCategory = 'all';

    // Get active language dynamically
    const getLang = () => localStorage.getItem('krishi_lang') || 'en';

    // Voice Assistant Setup
    const voiceBtn = document.getElementById('voice-scheme-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN'; // Indian English

        recognition.onstart = () => {
            searchInput.placeholder = "Listening...";
            if(voiceBtn) {
                voiceBtn.classList.replace('fa-microphone', 'fa-spinner');
                voiceBtn.classList.add('fa-spin');
            }
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
            }
            if (finalTranscript) {
                searchInput.value = finalTranscript;
                filterAndSearch();
            }
        };

        recognition.onerror = (event) => {
            console.error("Voice error:", event.error);
            if (event.error === 'not-allowed') alert("Microphone access blocked. Please type your search.");
            resetVoiceUI();
        };

        recognition.onend = () => resetVoiceUI();
    }

    function resetVoiceUI() {
        const lang = getLang();
        searchInput.placeholder = lang === 'mr' ? "नावाने योजना शोधा..." : (lang === 'hi' ? "नाम से योजनाएं खोजें..." : "Search schemes by name...");
        if(voiceBtn) {
            voiceBtn.classList.replace('fa-spinner', 'fa-microphone');
            voiceBtn.classList.remove('fa-spin');
        }
    }

    if (voiceBtn) {
        voiceBtn.addEventListener('click', () => {
            if (!recognition) {
                alert("Voice search is not supported in your browser.");
                return;
            }
            try {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                recognition.start();
            } catch (e) {
                console.error("Error starting mic", e);
            }
        });
    }

    // Multilingual Schemes Data
    const schemesData = [
        {
            id: 'pm-kisan',
            type: 'central',
            category: 'Subsidy',
            name: {
                en: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
                hi: 'प्रधानमंत्री किसान सम्मान निधि (पीएम-किसान)',
                mr: 'प्रधानमंत्री किसान सन्मान निधी (पीएम-किसान)'
            },
            shortDesc: {
                en: 'A central scheme providing income support of ₹6,000 per year to all landholding farmer families.',
                hi: 'सभी भूमिधारक किसान परिवारों को प्रति वर्ष ₹6,000 की आय सहायता प्रदान करने वाली एक केंद्रीय योजना।',
                mr: 'सर्व भूधारक शेतकरी कुटुंबांना प्रति वर्ष ₹6,000 ची आर्थिक मदत देणारी केंद्रीय योजना.'
            },
            desc: {
                en: 'PM-KISAN is a central sector scheme with 100% funding from the Government of India. Income support of ₹6,000 per year is provided to all farmer families across the country in three equal installments of ₹2,000.',
                hi: 'पीएम-किसान भारत सरकार द्वारा 100% वित्तपोषित योजना है। देश भर के किसान परिवारों को ₹2,000 की तीन समान किस्तों में प्रति वर्ष ₹6,000 की आय सहायता प्रदान की जाती है।',
                mr: 'पीएम-किसान ही भारत सरकारची 100% अनुदानित योजना आहे. देशभरातील शेतकरी कुटुंबांना ₹2,000 च्या तीन समान हप्त्यांमध्ये दरवर्षी ₹6,000 ची आर्थिक मदत दिली जाते.'
            },
            eligibility: {
                en: ['Must be a landholding farmer family.', 'Must hold cultivable land.', 'High-income earners are not eligible.'],
                hi: ['भूमिधारक किसान परिवार होना चाहिए।', 'खेती योग्य भूमि होनी चाहिए।', 'उच्च आय वाले लोग पात्र नहीं हैं।'],
                mr: ['भूधारक शेतकरी कुटुंब असणे आवश्यक आहे.', 'लागवडीयोग्य जमीन असणे आवश्यक आहे.', 'उच्च उत्पन्न असणारे पात्र नाहीत.']
            },
            benefits: {
                en: ['Direct cash transfer of ₹6,000 annually.', 'Financial support for seeds and fertilizers.', 'Reduces dependency on moneylenders.'],
                hi: ['सालाना ₹6,000 का सीधा नकद हस्तांतरण।', 'बीज और उर्वरकों के लिए वित्तीय सहायता।', 'साहूकारों पर निर्भरता कम करता है।'],
                mr: ['वार्षिक ₹6,000 थेट बँक खात्यात जमा.', 'बियाणे आणि खतांसाठी आर्थिक मदत.', 'सावकारांवरील अवलंबित्व कमी करते.']
            },
            steps: {
                en: ['Visit PM-KISAN portal.', 'Click "New Farmer Registration".', 'Enter Aadhaar and land details.', 'Submit form and track status.'],
                hi: ['पीएम-किसान पोर्टल पर जाएं।', '"न्यू फार्मर रजिस्ट्रेशन" पर क्लिक करें।', 'आधार और जमीन का विवरण दर्ज करें।', 'फॉर्म जमा करें और स्थिति ट्रैक करें।'],
                mr: ['पीएम-किसान पोर्टलला भेट द्या.', '"नवीन शेतकरी नोंदणी" वर क्लिक करा.', 'आधार आणि जमिनीचे तपशील प्रविष्ट करा.', 'फॉर्म सबमिट करा आणि स्थिती तपासा.']
            },
            link: 'https://pmkisan.gov.in'
        },
        {
            id: 'pmfby',
            type: 'central',
            category: 'Insurance',
            name: {
                en: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
                hi: 'प्रधानमंत्री फसल बीमा योजना (पीएमएफबीवाई)',
                mr: 'प्रधानमंत्री पीक विमा योजना (पीएमएफबीवाय)'
            },
            shortDesc: {
                en: 'Affordable crop insurance scheme to protect farmers against crop failure due to natural calamities.',
                hi: 'प्राकृतिक आपदाओं के कारण फसल खराब होने पर किसानों को बचाने के लिए किफायती फसल बीमा योजना।',
                mr: 'नैसर्गिक आपत्तीमुळे पिकांचे नुकसान झाल्यास शेतकऱ्यांना संरक्षण देण्यासाठी परवडणारी पीक विमा योजना.'
            },
            desc: {
                en: 'PMFBY aims to provide insurance coverage and financial support to farmers in the event of failure of any of the notified crops as a result of natural calamities, pests & diseases.',
                hi: 'पीएमएफबीवाई का उद्देश्य प्राकृतिक आपदाओं, कीटों और बीमारियों के कारण फसल खराब होने की स्थिति में किसानों को बीमा कवरेज प्रदान करना है।',
                mr: 'नैसर्गिक आपत्ती, कीड आणि रोगांमुळे पिकांचे नुकसान झाल्यास शेतकऱ्यांना विमा संरक्षण आणि आर्थिक मदत देणे हा या योजनेचा उद्देश आहे.'
            },
            eligibility: {
                en: ['All farmers growing notified crops.', 'Sharecroppers and tenant farmers.', 'Non-loanee farmers can opt in.'],
                hi: ['अधिसूचित फसल उगाने वाले सभी किसान।', 'बटाईदार और किरायेदार किसान।', 'गैर-ऋणी किसान भी शामिल हो सकते हैं।'],
                mr: ['अधिसूचित पिके घेणारे सर्व शेतकरी.', 'बटईदार आणि कुळ शेतकरी.', 'कर्ज नसलेले शेतकरीही सहभागी होऊ शकतात.']
            },
            benefits: {
                en: ['Very low premium rates (1.5% to 5%).', 'Full insured amount if crop fails.', 'Covers post-harvest losses.'],
                hi: ['बहुत कम प्रीमियम दरें (1.5% से 5%)।', 'फसल खराब होने पर पूरी बीमा राशि।', 'कटाई के बाद के नुकसान को कवर करता है।'],
                mr: ['अतिशय कमी प्रीमियम दर (1.5% ते 5%).', 'पीक वाया गेल्यास पूर्ण विमा रक्कम मिळते.', 'काढणीपश्चात होणारे नुकसानही कव्हर केले जाते.']
            },
            steps: {
                en: ['Register on National Crop Insurance Portal.', 'Provide land and sowing details.', 'Pay premium amount.', 'Inform bank within 72 hours of crop loss.'],
                hi: ['राष्ट्रीय फसल बीमा पोर्टल पर पंजीकरण करें।', 'भूमि और बुवाई का विवरण दें।', 'प्रीमियम राशि का भुगतान करें।', 'फसल खराब होने पर 72 घंटे में सूचित करें।'],
                mr: ['राष्ट्रीय पीक विमा पोर्टलवर नोंदणी करा.', 'जमीन आणि पेरणीचे तपशील द्या.', 'प्रीमियम भरा.', 'पिकाचे नुकसान झाल्यास 72 तासांच्या आत बँकेला कळवा.']
            },
            link: 'https://pmfby.gov.in'
        },
        {
            id: 'kcc',
            type: 'central',
            category: 'Loan',
            name: {
                en: 'Kisan Credit Card (KCC)',
                hi: 'किसान क्रेडिट कार्ड (केसीसी)',
                mr: 'किसान क्रेडिट कार्ड (केसीसी)'
            },
            shortDesc: {
                en: 'Provides farmers with timely access to credit for agricultural needs at very low interest rates.',
                hi: 'किसानों को बहुत कम ब्याज दरों पर कृषि ऋण तक समय पर पहुंच प्रदान करता है।',
                mr: 'शेतकऱ्यांना अत्यंत कमी व्याजदरात शेतीसाठी वेळेवर कर्ज उपलब्ध करून देते.'
            },
            desc: {
                en: 'The KCC scheme aims to provide adequate and timely credit support under a single window with simplified procedures to the farmers for their cultivation needs.',
                hi: 'केसीसी योजना का उद्देश्य खेती की जरूरतों के लिए एक ही खिड़की के तहत किसानों को पर्याप्त और समय पर ऋण सहायता प्रदान करना है।',
                mr: 'केसीसी योजनेचा उद्देश शेतकऱ्यांना त्यांच्या शेतीच्या गरजांसाठी एकाच खिडकीखाली पुरेशी आणि वेळेवर कर्ज सुविधा उपलब्ध करून देणे हा आहे.'
            },
            eligibility: {
                en: ['Individual owner-cultivators.', 'Tenant farmers.', 'Self Help Groups (SHGs).'],
                hi: ['व्यक्तिगत किसान।', 'किरायेदार किसान।', 'स्वयं सहायता समूह।'],
                mr: ['वैयक्तिक शेतकरी.', 'कुळ शेतकरी.', 'स्वयंसहायता गट (SHGs).']
            },
            benefits: {
                en: ['Crop loans up to ₹3 lakh at 4% interest.', 'ATM-enabled RuPay Card.', 'Personal accident insurance.'],
                hi: ['4% ब्याज पर ₹3 लाख तक का फसल ऋण।', 'एटीएम-सक्षम रुपे कार्ड।', 'व्यक्तिगत दुर्घटना बीमा।'],
                mr: ['4% व्याजाने ₹3 लाखांपर्यंत पीक कर्ज.', 'एटीएम-सक्षम रुपे कार्ड.', 'वैयक्तिक अपघात विमा.']
            },
            steps: {
                en: ['Download KCC form.', 'Fill crop and land details.', 'Submit to bank with Aadhaar.', 'Bank issues card after verification.'],
                hi: ['केसीसी फॉर्म डाउनलोड करें।', 'फसल और जमीन का विवरण भरें।', 'आधार के साथ बैंक में जमा करें।', 'बैंक कार्ड जारी करेगा।'],
                mr: ['केसीसी फॉर्म डाउनलोड करा.', 'पीक आणि जमिनीचे तपशील भरा.', 'आधार कार्डसह बँकेत जमा करा.', 'बँक पडताळणीनंतर कार्ड देईल.']
            },
            link: 'https://www.myscheme.gov.in/schemes/kcc'
        }
    ];

    // Initialize
    renderSchemes(schemesData);

    // Event Listeners for Filters
    typeFilters.forEach(btn => {
        btn.addEventListener('click', (e) => {
            typeFilters.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentType = e.target.dataset.type;
            filterAndSearch();
        });
    });

    categoryFilters.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryFilters.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.cat;
            filterAndSearch();
        });
    });

    searchInput.addEventListener('input', filterAndSearch);

    // Listen to Language Changes globally if triggered by profile
    window.addEventListener('storage', (e) => {
        if(e.key === 'krishi_lang') {
            filterAndSearch(); // re-render dynamically on lang change
        }
    });

    // Filter Function
    function filterAndSearch() {
        const lang = getLang();
        const query = searchInput.value.toLowerCase().trim();
        
        const filtered = schemesData.filter(scheme => {
            const matchType = currentType === 'all' || scheme.type === currentType;
            const matchCat = currentCategory === 'all' || scheme.category === currentCategory;
            
            // Search in the currently active language
            const nameText = (scheme.name[lang] || scheme.name.en).toLowerCase();
            const descText = (scheme.shortDesc[lang] || scheme.shortDesc.en).toLowerCase();
            const matchSearch = nameText.includes(query) || descText.includes(query);
                              
            return matchType && matchCat && matchSearch;
        });

        renderSchemes(filtered);
    }

    // Render Function
    function renderSchemes(data) {
        schemesList.innerHTML = '';
        const lang = getLang();
        
        if (data.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        data.forEach(scheme => {
            const card = document.createElement('div');
            card.className = 'scheme-card';
            card.onclick = () => openModal(scheme);

            const badgeClass = scheme.type === 'central' ? 'central' : 'state';
            const badgeText = scheme.type === 'central' ? (lang === 'mr' ? 'केंद्रीय योजना' : (lang === 'hi' ? 'केंद्रीय योजना' : 'Central Scheme')) 
                                                        : (lang === 'mr' ? 'राज्य योजना' : (lang === 'hi' ? 'राज्य योजना' : 'State Scheme'));

            const catTranslation = lang === 'mr' ? (scheme.category === 'Subsidy' ? 'अनुदान' : (scheme.category === 'Insurance' ? 'विमा' : (scheme.category === 'Loan' ? 'कर्ज' : scheme.category))) 
                                 : (lang === 'hi' ? (scheme.category === 'Subsidy' ? 'सब्सिडी' : (scheme.category === 'Insurance' ? 'बीमा' : (scheme.category === 'Loan' ? 'ऋण' : scheme.category))) : scheme.category);

            const readMoreText = lang === 'mr' ? 'अधिक वाचा' : (lang === 'hi' ? 'और पढ़ें' : 'Read More');

            card.innerHTML = `
                <div class="scheme-header">
                    <h3>${scheme.name[lang] || scheme.name.en}</h3>
                    <span class="badge ${badgeClass}">${badgeText}</span>
                </div>
                <p class="scheme-desc">${scheme.shortDesc[lang] || scheme.shortDesc.en}</p>
                <div class="scheme-footer">
                    <span class="category-tag"><i class="fa-solid fa-tag"></i> ${catTranslation}</span>
                    <span class="read-more">${readMoreText} <i class="fa-solid fa-arrow-right"></i></span>
                </div>
            `;
            schemesList.appendChild(card);
        });

        if (typeof window.applyTranslations === 'function') {
            window.applyTranslations(lang);
        }
    }

    // Modal Logic
    function openModal(scheme) {
        const lang = getLang();
        
        modalTitle.textContent = scheme.name[lang] || scheme.name.en;
        modalDesc.textContent = scheme.desc[lang] || scheme.desc.en;
        
        const catTranslation = lang === 'mr' ? (scheme.category === 'Subsidy' ? 'अनुदान' : (scheme.category === 'Insurance' ? 'विमा' : (scheme.category === 'Loan' ? 'कर्ज' : scheme.category))) 
                             : (lang === 'hi' ? (scheme.category === 'Subsidy' ? 'सब्सिडी' : (scheme.category === 'Insurance' ? 'बीमा' : (scheme.category === 'Loan' ? 'ऋण' : scheme.category))) : scheme.category);
        modalCategory.innerHTML = `<i class="fa-solid fa-tag"></i> ${catTranslation}`;
        
        modalType.textContent = scheme.type === 'central' ? (lang === 'mr' ? 'केंद्रीय योजना' : (lang === 'hi' ? 'केंद्रीय योजना' : 'Central Scheme')) 
                                                        : (lang === 'mr' ? 'राज्य योजना' : (lang === 'hi' ? 'राज्य योजना' : 'State Scheme'));
        modalType.className = `modal-badge ${scheme.type === 'central' ? 'central' : 'state'}`;

        const eligArray = scheme.eligibility[lang] || scheme.eligibility.en;
        modalEligibility.innerHTML = eligArray.map(item => `<li>${item}</li>`).join('');
        
        const benArray = scheme.benefits[lang] || scheme.benefits.en;
        modalBenefits.innerHTML = benArray.map(item => `<li>${item}</li>`).join('');
        
        const stepsArray = scheme.steps[lang] || scheme.steps.en;
        modalSteps.innerHTML = stepsArray.map(item => `<li>${item}</li>`).join('');
        
        modalLink.href = scheme.link;

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; 
    }

    closeModalBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    });
});
