document.addEventListener('DOMContentLoaded', () => {
    const chatInput = document.getElementById('chat-input');
    const fabBtn = document.getElementById('fab-btn');
    const micIcon = document.getElementById('mic-icon');
    const sendIcon = document.getElementById('send-icon');
    const chatMessages = document.getElementById('chat-messages');

    // Handle sending message
    async function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message
        appendMessage(text, 'user');
        chatInput.value = '';

        // Disable input while waiting
        chatInput.disabled = true;
        fabBtn.style.opacity = '0.5';

        // Show typing indicator
        const typingId = 'typing-' + Date.now();
        appendMessage('...', 'ai', typingId);

        try {
            const response = await fetchAIResponse(text);
            // Remove typing indicator
            const typingElement = document.getElementById(typingId);
            if (typingElement) typingElement.remove();

            appendMessage(response, 'ai');
            speakText(response);
        } catch (error) {
            const typingElement = document.getElementById(typingId);
            if (typingElement) typingElement.remove();

            appendMessage("Sorry, I'm having trouble connecting right now. Please check your network or API key.", 'ai');
            console.error("OpenAI Error:", error);
        } finally {
            chatInput.disabled = false;
            fabBtn.style.opacity = '1';
            chatInput.focus();
            toggleFabIcon(); // reset icon based on input
        }
    }

    // Append message to UI
    function appendMessage(text, sender, id = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        if (id) messageDiv.id = id;

        // Convert newlines to HTML breaks for better formatting
        const formattedText = text.replace(/\n/g, '<br>');

        // WhatsApp doesn't use avatars in 1-on-1 chat bubbles, so we omit message-avatar
        messageDiv.innerHTML = `
            <div class="message-bubble">
                ${formattedText}
            </div>
        `;

        chatMessages.appendChild(messageDiv);

        // Scroll to bottom smoothly
        const container = chatMessages.parentElement;
        container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
        });
    }

    // OpenAI API integration
    const OPENAI_API_KEY = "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";

    let conversationHistory = [
        {
            role: "system",
            content: "You are Krishi AI, a helpful farming assistant for Indian farmers. Reply in very simple language."
        }
    ];

    async function fetchAIResponse(userMessage) {
        conversationHistory.push({ role: "user", content: userMessage });

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: conversationHistory,
                temperature: 0.7,
                max_tokens: 150
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        const aiMessage = data.choices[0].message.content;

        conversationHistory.push({ role: "assistant", content: aiMessage });

        return aiMessage;
    }

    // Handle FAB icon toggle
    function toggleFabIcon() {
        if (chatInput.value.trim().length > 0) {
            micIcon.classList.add('hidden');
            sendIcon.classList.remove('hidden');
        } else {
            sendIcon.classList.add('hidden');
            micIcon.classList.remove('hidden');
        }
    }

    // Event Listeners
    chatInput.addEventListener('input', toggleFabIcon);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Web Speech API for Voice Input (Speech-to-Text)
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-IN'; // Indian English

        recognition.onstart = () => {
            isListening = true;
            fabBtn.classList.add('listening');
            chatInput.placeholder = "Listening...";
            chatInput.disabled = true;
        };

        recognition.onresult = (event) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }
            if (finalTranscript) {
                chatInput.value = finalTranscript;
            }
        };

        recognition.onerror = (event) => {
            console.error("Speech Recognition Error:", event.error);
            resetMicState();
            
            if (event.error === 'not-allowed') {
                alert("Microphone access was denied! If you are opening this file directly from your computer (file:// path), Google Chrome automatically blocks microphone access for security reasons.\n\nTo fix this: Please type your messages, or run the app on a local web server.");
            } else if (event.error === 'no-speech') {
                chatInput.placeholder = "No speech detected.";
            } else {
                chatInput.placeholder = "Voice error. Try typing.";
            }
        };

        recognition.onend = () => {
            resetMicState();
            // Give a tiny delay to let the input value update properly
            setTimeout(() => {
                if (chatInput.value.trim() !== '') {
                    sendMessage();
                }
            }, 300);
        };
    } else {
        console.warn("Speech Recognition API not supported in this browser.");
    }

    function resetMicState() {
        isListening = false;
        fabBtn.classList.remove('listening');
        chatInput.disabled = false;
        if (chatInput.placeholder === "Listening...") {
            chatInput.placeholder = "Message";
        }
        chatInput.focus();
        toggleFabIcon();
    }

    fabBtn.addEventListener('click', () => {
        if (chatInput.value.trim().length > 0) {
            // If there's text, act as Send button
            sendMessage();
        } else {
            // If no text, act as Mic button
            if (!recognition) {
                alert("Speech recognition is not supported in your browser. Please try typing.");
                return;
            }

            if (isListening) {
                recognition.stop();
            } else {
                // Cancel any ongoing AI speech when user starts talking
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                
                try {
                    recognition.start();
                } catch (e) {
                    console.error("Could not start recognition:", e);
                }
            }
        }
    });

    // Web Speech API for Voice Output (Text-to-Speech)
    function speakText(text) {
        if (!window.speechSynthesis) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-IN'; // Indian English
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        window.speechSynthesis.speak(utterance);
    }
});