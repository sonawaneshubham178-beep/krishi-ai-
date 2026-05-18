document.addEventListener('DOMContentLoaded', () => {
    const cameraUpload = document.getElementById('camera-upload');
    const galleryUpload = document.getElementById('gallery-upload');
    const uploadArea = document.getElementById('upload-area');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const imagePreview = document.getElementById('image-preview');
    const scanBtn = document.getElementById('scan-btn');
    const retakeBtn = document.getElementById('retake-btn');
    
    const uploadSection = document.getElementById('upload-section');
    const scanningState = document.getElementById('scanning-state');
    const resultsSection = document.getElementById('results-section');

    const diseaseName = document.getElementById('disease-name');
    const confidenceLevel = document.getElementById('confidence-level');
    const treatmentList = document.getElementById('treatment-list');

    // Handle Drag and Drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // Handle Click Upload
    cameraUpload.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    galleryUpload.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreview.classList.remove('hidden');
            uploadPlaceholder.classList.add('hidden');
            
            scanBtn.disabled = false;
            retakeBtn.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }

    // Reset Image Selection
    retakeBtn.addEventListener('click', () => {
        imagePreview.src = '';
        imagePreview.classList.add('hidden');
        uploadPlaceholder.classList.remove('hidden');
        cameraUpload.value = ''; // Clear input
        galleryUpload.value = ''; // Clear input
        
        scanBtn.disabled = true;
        retakeBtn.classList.add('hidden');
        resultsSection.classList.add('hidden');
    });

    // Handle Scan Process
    scanBtn.addEventListener('click', async () => {
        // Hide upload section and show scanning animation
        uploadSection.classList.add('hidden');
        scanningState.classList.remove('hidden');

        // Simulate API call to Plant Disease API (e.g., Plant.id)
        try {
            const results = await mockPlantDiseaseAPI();
            displayResults(results);
        } catch (error) {
            console.error('Scan failed:', error);
            alert('Failed to analyze image. Please try again.');
            
            // Revert back
            scanningState.classList.add('hidden');
            uploadSection.classList.remove('hidden');
        }
    });

    function displayResults(data) {
        const lang = localStorage.getItem('krishi_lang') || 'en';

        // Hide scanning, show results and upload section
        scanningState.classList.add('hidden');
        uploadSection.classList.remove('hidden');
        resultsSection.classList.remove('hidden');

        // Update UI
        diseaseName.textContent = data.disease[lang] || data.disease.en;
        
        const matchText = lang === 'mr' ? 'मॅच' : (lang === 'hi' ? 'मैच' : 'Match');
        confidenceLevel.textContent = `${data.confidence}% ${matchText}`;
        
        // Update styling based on severity
        const statusIndicator = document.querySelector('.status-indicator');
        statusIndicator.className = 'status-indicator'; // reset
        if (data.severity === 'high') {
            statusIndicator.classList.add('danger');
            statusIndicator.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
        } else if (data.severity === 'medium') {
            statusIndicator.classList.add('warning');
            statusIndicator.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
        } else {
            statusIndicator.classList.add('safe');
            statusIndicator.innerHTML = '<i class="fa-solid fa-check-circle"></i>';
        }

        // Update Treatments
        treatmentList.innerHTML = '';
        const currentTreatments = data.treatments[lang] || data.treatments.en;
        currentTreatments.forEach(treatment => {
            const li = document.createElement('li');
            li.textContent = treatment;
            treatmentList.appendChild(li);
        });

        // Trigger global DOM translation just in case some static elements missed it
        if (typeof window.applyTranslations === 'function') {
            window.applyTranslations(lang);
        }

        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }

    // Mock API function to simulate processing delay and return realistic results
    function mockPlantDiseaseAPI() {
        return new Promise((resolve) => {
            setTimeout(() => {
                const mockResponses = [
                    {
                        disease: {
                            en: 'Early Blight (Alternaria solani)',
                            hi: 'अर्ली ब्लाइट (अल्टरनेरिया सोलानी)',
                            mr: 'अर्ली ब्लाइट (अल्टरनेरिया सोलानी)'
                        },
                        confidence: 94,
                        severity: 'medium',
                        treatments: {
                            en: [
                                'Remove and destroy affected lower leaves.',
                                'Apply a copper-based fungicide immediately.',
                                'Ensure proper spacing for good air circulation.',
                                'Avoid overhead watering to keep leaves dry.'
                            ],
                            hi: [
                                'प्रभावित निचली पत्तियों को हटाकर नष्ट कर दें।',
                                'तुरंत कॉपर आधारित कवकनाशी (फंगीसाइड) लगाएं।',
                                'हवा के अच्छे प्रवाह के लिए उचित दूरी सुनिश्चित करें।',
                                'पत्तियों को सूखा रखने के लिए ऊपर से पानी देने से बचें।'
                            ],
                            mr: [
                                'प्रभावित खालची पाने काढून नष्ट करा.',
                                'ताबडतोब तांबे-आधारित बुरशीनाशक फवारणी करा.',
                                'चांगल्या हवा खेळती राहण्यासाठी योग्य अंतर ठेवा.',
                                'पाने कोरडी राहण्यासाठी वरून पाणी देणे टाळा.'
                            ]
                        }
                    },
                    {
                        disease: {
                            en: 'Late Blight (Phytophthora infestans)',
                            hi: 'लेट ब्लाइट (फाइटोफ्थोरा इन्फेस्टन्स)',
                            mr: 'लेट ब्लाइट (फायटोफ्थोरा इन्फेस्टन्स)'
                        },
                        confidence: 98,
                        severity: 'high',
                        treatments: {
                            en: [
                                'Immediately apply systematic fungicides (e.g., Mancozeb).',
                                'Destroy severely infected plants to prevent spreading.',
                                'Improve drainage and avoid waterlogging.',
                                'Do not compost infected plant material.'
                            ],
                            hi: [
                                'तुरंत व्यवस्थित कवकनाशी (जैसे मैनकोजेब) लगाएं।',
                                'फैलने से रोकने के लिए गंभीर रूप से संक्रमित पौधों को नष्ट कर दें।',
                                'जल निकासी में सुधार करें और जलभराव से बचें।',
                                'संक्रमित पौधे की सामग्री से खाद न बनाएं।'
                            ],
                            mr: [
                                'ताबडतोब प्रणालीगत बुरशीनाशके लागू करा (उदा., मँकोझेब).',
                                'संसर्ग पसरू नये म्हणून जास्त बाधित झाडे नष्ट करा.',
                                'पाण्याचा निचरा सुधारा आणि पाणी साचू देऊ नका.',
                                'संक्रमित वनस्पती सामग्री खतात वापरू नका.'
                            ]
                        }
                    },
                    {
                        disease: {
                            en: 'Powdery Mildew',
                            hi: 'पाउडरी मिल्ड्यू (चूर्णी फफूंद)',
                            mr: 'पावडरी मिल्ड्यू (भुरी रोग)'
                        },
                        confidence: 89,
                        severity: 'medium',
                        treatments: {
                            en: [
                                'Spray sulfur-based organic fungicides.',
                                'Prune overcrowded areas to increase sunlight and airflow.',
                                'Avoid excess nitrogen fertilizer application.',
                                'Water at soil level to avoid wetting leaves.'
                            ],
                            hi: [
                                'सल्फर आधारित जैविक कवकनाशी का छिड़काव करें।',
                                'धूप और हवा के प्रवाह को बढ़ाने के लिए भीड़भाड़ वाले हिस्सों की छंटाई करें।',
                                'अतिरिक्त नाइट्रोजन उर्वरक के उपयोग से बचें।',
                                'पत्तियों को भीगने से बचाने के लिए मिट्टी के स्तर पर पानी दें।'
                            ],
                            mr: [
                                'सल्फर-आधारित सेंद्रिय बुरशीनाशकाची फवारणी करा.',
                                'सूर्यप्रकाश आणि हवा वाढवण्यासाठी जास्त गर्दी असलेल्या फांद्या छाटा.',
                                'जास्त नायट्रोजन खताचा वापर टाळा.',
                                'पाने ओले होणे टाळण्यासाठी जमिनीच्या पातळीवर पाणी द्या.'
                            ]
                        }
                    },
                    {
                        disease: {
                            en: 'Healthy Plant',
                            hi: 'स्वस्थ पौधा',
                            mr: 'निरोगी रोप'
                        },
                        confidence: 99,
                        severity: 'low',
                        treatments: {
                            en: [
                                'No action needed. Plant is healthy.',
                                'Continue regular watering schedule.',
                                'Maintain current fertilizer regimen.'
                            ],
                            hi: [
                                'किसी कार्रवाई की आवश्यकता नहीं है। पौधा स्वस्थ है।',
                                'नियमित पानी देने का शेड्यूल जारी रखें।',
                                'वर्तमान उर्वरक व्यवस्था बनाए रखें।'
                            ],
                            mr: [
                                'कोणत्याही कृतीची आवश्यकता नाही. रोप निरोगी आहे.',
                                'नियमित पाणी देण्याचे वेळापत्रक चालू ठेवा.',
                                'सध्याचे खताचे नियोजन चालू ठेवा.'
                            ]
                        }
                    }
                ];

                // Pick a random mock response to simulate analyzing different images
                const randomIndex = Math.floor(Math.random() * mockResponses.length);
                resolve(mockResponses[randomIndex]);
                
            }, 3000); // 3 seconds fake scanning delay
        });
    }
});
