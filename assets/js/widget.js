/* ============================================
   CROSSCLOUDAI GYM T1 - WIDGET.JS
   AI Chat Widget UI - Bubble, Panel, Keyboard Handling
   Floating bottom-right (opposite of scroll-to-top)
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // WIDGET STATE
    // ============================================
    const widgetState = {
        isOpen: false,
        language: 'en',
        csrfToken: null,
        sessionId: null,
        currentFlow: null,
        flowStep: 0,
        leadData: {},
        messageHistory: []
    };

    // ============================================
    // DOM ELEMENTS
    // ============================================
    const widgetBubble = document.getElementById('ai-widget-bubble');
    const widgetPanel = document.getElementById('ai-widget-panel');
    const widgetClose = document.getElementById('ai-widget-close');
    const widgetMessages = document.getElementById('ai-widget-messages');
    const widgetInput = document.getElementById('ai-widget-input');
    const widgetSend = document.getElementById('ai-widget-send');
    const widgetLangToggle = document.getElementById('ai-widget-lang');

    // ============================================
    // LANGUAGE STRINGS
    // ============================================
    const strings = {
        en: {
            greeting: "Hi! Welcome to our gym. How can I help you today?",
            languagePrompt: "Choose your language:",
            enButton: "English",
            hiButton: "Hindi",
            typePlaceholder: "Type your message...",
            send: "Send",
            close: "Close",
            typing: "Typing...",
            bookTrial: "Book Free Trial",
            joinNow: "Join Now",
            askFAQ: "Ask a Question",
            thanks: "Thank you! We'll contact you on WhatsApp shortly.",
            error: "Something went wrong. Please try again.",
            privacy: "Your data is secure. We follow DPDP guidelines."
        },
        hi: {
            greeting: "नमस्ते! हमारे जिम में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूँ?",
            languagePrompt: "अपनी भाषा चुनें:",
            enButton: "English",
            hiButton: "हिंदी",
            typePlaceholder: "अपना संदेश लिखें...",
            send: "भेजें",
            close: "बंद करें",
            typing: "टाइप कर रहा है...",
            bookTrial: "फ्री ट्रायल बुक करें",
            joinNow: "अभी जुड़ें",
            askFAQ: "सवाल पूछें",
            thanks: "धन्यवाद! हम जल्द ही WhatsApp पर संपर्क करेंगे।",
            error: "कुछ गलत हो गया। कृपया फिर से प्रयास करें।",
            privacy: "आपका डेटा सुरक्षित है। हम DPDP दिशानिर्देशों का पालन करते हैं।"
        }
    };

    function getString(key) {
        return strings[widgetState.language][key] || strings.en[key];
    }

    // ============================================
    // CSRF TOKEN FETCH
    // ============================================
    async function fetchCsrfToken() {
        try {
            const response = await fetch('backend/chat_proxy.php', {
                method: 'GET',
                credentials: 'same-origin'
            });
            const data = await response.json();
            if (data.csrf_token) {
                widgetState.csrfToken = data.csrf_token;
                widgetState.sessionId = data.session_id;
            }
        } catch (e) {
            console.warn('CSRF fetch failed, using fallback');
            widgetState.csrfToken = 'fallback_' + Date.now();
        }
    }

    // ============================================
    // WIDGET TOGGLE
    // ============================================
    function toggleWidget() {
        widgetState.isOpen = !widgetState.isOpen;

        if (widgetState.isOpen) {
            widgetPanel.classList.add('active');
            widgetBubble.setAttribute('aria-expanded', 'true');
            widgetInput.focus();

            // Initialize on first open
            if (widgetMessages.children.length === 0) {
                showLanguageSelection();
            }

            // Fetch CSRF if not present
            if (!widgetState.csrfToken) {
                fetchCsrfToken();
            }
        } else {
            widgetPanel.classList.remove('active');
            widgetBubble.setAttribute('aria-expanded', 'false');
        }
    }

    if (widgetBubble) {
        widgetBubble.addEventListener('click', toggleWidget);
        widgetBubble.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleWidget();
            }
        });
    }

    if (widgetClose) {
        widgetClose.addEventListener('click', toggleWidget);
    }

    // ============================================
    // MESSAGE FUNCTIONS
    // ============================================
    function addMessage(text, type = 'bot') {
        const msgDiv = document.createElement('div');
        msgDiv.className = `widget-message widget-message--${type}`;

        const content = document.createElement('div');
        content.className = 'widget-message__content';
        content.textContent = text;

        msgDiv.appendChild(content);
        widgetMessages.appendChild(msgDiv);
        widgetMessages.scrollTop = widgetMessages.scrollHeight;

        widgetState.messageHistory.push({ type, text, time: Date.now() });
    }

    function addTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'widget-message widget-message--bot typing-indicator-container';
        typingDiv.id = 'typing-indicator';

        const content = document.createElement('div');
        content.className = 'widget-message__content';
        content.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';

        typingDiv.appendChild(content);
        widgetMessages.appendChild(typingDiv);
        widgetMessages.scrollTop = widgetMessages.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
    }

    function addQuickReplies(options) {
        const repliesDiv = document.createElement('div');
        repliesDiv.className = 'widget-quick-replies';

        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'widget-quick-btn';
            btn.textContent = opt.label;
            btn.addEventListener('click', () => {
                addMessage(opt.label, 'user');
                if (opt.action) opt.action();
            });
            repliesDiv.appendChild(btn);
        });

        widgetMessages.appendChild(repliesDiv);
        widgetMessages.scrollTop = widgetMessages.scrollHeight;
    }

    // ============================================
    // LANGUAGE SELECTION
    // ============================================
    function showLanguageSelection() {
        addMessage(getString('languagePrompt'), 'bot');

        const langDiv = document.createElement('div');
        langDiv.className = 'widget-quick-replies';

        const enBtn = document.createElement('button');
        enBtn.className = 'widget-quick-btn';
        enBtn.textContent = getString('enButton');
        enBtn.addEventListener('click', () => setLanguage('en'));

        const hiBtn = document.createElement('button');
        hiBtn.className = 'widget-quick-btn';
        hiBtn.textContent = getString('hiButton');
        hiBtn.addEventListener('click', () => setLanguage('hi'));

        langDiv.appendChild(enBtn);
        langDiv.appendChild(hiBtn);
        widgetMessages.appendChild(langDiv);
        widgetMessages.scrollTop = widgetMessages.scrollHeight;
    }

    function setLanguage(lang) {
        widgetState.language = lang;

        // Clear messages and restart
        widgetMessages.innerHTML = '';

        addTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(getString('greeting'), 'bot');
            showMainMenu();
        }, 600);
    }

    // ============================================
    // MAIN MENU
    // ============================================
    function showMainMenu() {
        const options = [
            { label: getString('bookTrial'), action: () => startFlow('trial') },
            { label: getString('joinNow'), action: () => startFlow('membership') },
            { label: getString('askFAQ'), action: () => startFlow('faq') }
        ];
        addQuickReplies(options);
    }

    // ============================================
    // CHAT FLOW ENGINE
    // ============================================
    const flows = {
        membership: {
            steps: [
                { question: 'en', hiQuestion: 'आप किस तरह की मेंबरशिप में दिलचस्पी रखते हैं?', key: 'interest', options: [
                    { label: 'en:Monthly Membership | hi:मासिक मेंबरशिप', value: 'monthly' },
                    { label: 'en:Quarterly Membership | hi:त्रैमासिक मेंबरशिप', value: 'quarterly' },
                    { label: 'en:Annual Membership | hi:वार्षिक मेंबरशिप', value: 'annual' },
                    { label: 'en:Personal Training | hi:पर्सनल ट्रेनिंग', value: 'personal_training' }
                ]},
                { question: 'en', hiQuestion: 'आपका फिटनेस गोल क्या है?', key: 'goal', options: [
                    { label: 'en:Weight Loss | hi:वजन कम करना', value: 'weight_loss' },
                    { label: 'en:Muscle Gain | hi:मसल गेन', value: 'muscle_gain' },
                    { label: 'en:General Fitness | hi:सामान्य फिटनेस', value: 'general_fitness' },
                    { label: 'en:Strength Training | hi:स्ट्रेंथ ट्रेनिंग', value: 'strength' }
                ]},
                { question: 'en', hiQuestion: 'आपको किस समय जिम आना पसंद है?', key: 'timing', options: [
                    { label: 'en:Morning (6AM-12PM) | hi:सुबह (6AM-12PM)', value: 'morning' },
                    { label: 'en:Afternoon (12PM-5PM) | hi:दोपहर (12PM-5PM)', value: 'afternoon' },
                    { label: 'en:Evening (5PM-10PM) | hi:शाम (5PM-10PM)', value: 'evening' },
                    { label: 'en:Anytime | hi:कभी भी', value: 'anytime' }
                ]},
                { question: 'en', hiQuestion: 'कृपया अपना नाम बताएं:', key: 'name', type: 'text' },
                { question: 'en', hiQuestion: 'कृपया अपना WhatsApp नंबर दें:', key: 'phone', type: 'phone' }
            ],
            getQuestion(step) {
                const q = this.steps[step];
                return widgetState.language === 'hi' ? q.hiQuestion : q.question;
            }
        },
        trial: {
            steps: [
                { question: 'Would you like to book a free trial?', hiQuestion: 'क्या आप फ्री ट्रायल बुक करना चाहेंगे?', key: 'trial_confirm', options: [
                    { label: 'en:Yes, book now! | hi:हाँ, अभी बुक करें!', value: 'yes' },
                    { label: 'en:Maybe later | hi:शायद बाद में', value: 'no' }
                ]},
                { question: 'Which date works for you?', hiQuestion: 'कौन सी तारीख आपके लिए सही रहेगी?', key: 'trial_date', type: 'date' },
                { question: 'Preferred time slot?', hiQuestion: 'पसंदीदा समय स्लॉट?', key: 'time_slot', options: [
                    { label: 'en:Morning (6AM-10AM) | hi:सुबह (6AM-10AM)', value: 'morning' },
                    { label: 'en:Afternoon (12PM-4PM) | hi:दोपहर (12PM-4PM)', value: 'afternoon' },
                    { label: 'en:Evening (5PM-9PM) | hi:शाम (5PM-9PM)', value: 'evening' }
                ]},
                { question: 'Your name?', hiQuestion: 'आपका नाम?', key: 'name', type: 'text' },
                { question: 'Your phone number?', hiQuestion: 'आपका फोन नंबर?', key: 'phone', type: 'phone' }
            ],
            getQuestion(step) {
                const q = this.steps[step];
                return widgetState.language === 'hi' ? q.hiQuestion : q.question;
            }
        },
        faq: {
            questions: {
                en: [
                    { q: 'What are your gym timings?', a: 'We are open Monday-Saturday: 6AM-10PM, Sunday: 7AM-2PM.' },
                    { q: 'Do you offer personal training?', a: 'Yes! We have certified personal trainers. Packages start from Rs. 5,000/month.' },
                    { q: 'Is there a joining fee?', a: 'No joining fee! Just pick your membership plan and start.' },
                    { q: 'Do you have locker facilities?', a: 'Yes, all members get secure digital lockers included in membership.' },
                    { q: 'What classes do you offer?', a: 'HIIT, Strength Training, Yoga, Zumba, Boxing, and CrossFit.' },
                    { q: 'Can I freeze my membership?', a: 'Yes, you can freeze for up to 30 days with prior notice.' },
                    { q: 'Do you have parking?', a: 'Yes, free parking available for all members.' },
                    { q: 'What equipment do you have?', a: 'Full range: free weights, machines, cardio, functional training area.' },
                    { q: 'Is there a trial session?', a: 'Yes! One free trial session. Book through this chat.' },
                    { q: 'What are the membership prices?', a: 'Monthly: Rs. 2,999 | Quarterly: Rs. 7,999 | Annual: Rs. 24,999' },
                    { q: 'Do you offer nutrition guidance?', a: 'Yes, complimentary nutrition consultation with annual membership.' },
                    { q: 'Are trainers certified?', a: 'All our trainers are ACE/NSCA certified with 5+ years experience.' }
                ],
                hi: [
                    { q: 'जिम का समय क्या है?', a: 'सोमवार-शनिवार: सुबह 6 बजे से रात 10 बजे, रविवार: सुबह 7 बजे से दोपहर 2 बजे।' },
                    { q: 'क्या आप पर्सनल ट्रेनिंग देते हैं?', a: 'हाँ! हमारे पास सर्टिफाइड ट्रेनर्स हैं। पैकेज Rs. 5,000/महीने से शुरू।' },
                    { q: 'क्या ज्वाइनिंग फीस है?', a: 'नहीं! बस अपना प्लान चुनें और शुरू करें।' },
                    { q: 'क्या लॉकर की सुविधा है?', a: 'हाँ, सभी मेंबर्स को डिजिटल लॉकर मिलते हैं।' },
                    { q: 'कौन सी क्लासेज हैं?', a: 'HIIT, स्ट्रेंथ ट्रेनिंग, योगा, ज़ुम्बा, बॉक्सिंग, और क्रॉसफिट।' },
                    { q: 'क्या मेंबरशिप फ्रीज़ कर सकते हैं?', a: 'हाँ, 30 दिनों तक फ्रीज़ कर सकते हैं।' },
                    { q: 'क्या पार्किंग है?', a: 'हाँ, सभी मेंबर्स के लिए फ्री पार्किंग।' },
                    { q: 'क्या उपकरण हैं?', a: 'फ्री वेट्स, मशीनें, कार्डियो, फंक्शनल ट्रेनिंग एरिया।' },
                    { q: 'क्या ट्रायल सेशन है?', a: 'हाँ! एक फ्री ट्रायल सेशन। इस चैट से बुक करें।' },
                    { q: 'मेंबरशिप की कीमत?', a: 'मासिक: Rs. 2,999 | त्रैमासिक: Rs. 7,999 | वार्षिक: Rs. 24,999' },
                    { q: 'क्या न्यूट्रिशन गाइडेंस है?', a: 'हाँ, वार्षिक मेंबरशिप के साथ फ्री न्यूट्रिशन कंसल्टेशन।' },
                    { q: 'क्या ट्रेनर्स सर्टिफाइड हैं?', a: 'सभी ट्रेनर्स ACE/NSCA सर्टिफाइड हैं, 5+ साल का अनुभव।' }
                ]
            }
        }
    };

    function startFlow(flowName) {
        widgetState.currentFlow = flowName;
        widgetState.flowStep = 0;
        widgetState.leadData = { source: 'ai_widget', language: widgetState.language };

        if (flowName === 'faq') {
            showFAQMenu();
            return;
        }

        askCurrentStep();
    }

    function askCurrentStep() {
        const flow = flows[widgetState.currentFlow];
        if (!flow || widgetState.flowStep >= flow.steps.length) {
            submitLead();
            return;
        }

        const step = flow.steps[widgetState.flowStep];
        const question = flow.getQuestion(widgetState.flowStep);

        addTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(question, 'bot');

            if (step.options) {
                const opts = step.options.map(opt => {
                    const parts = opt.label.split(' | ');
                    const label = widgetState.language === 'hi' 
                        ? (parts[1] ? parts[1].replace('hi:', '') : opt.label)
                        : (parts[0] ? parts[0].replace('en:', '') : opt.label);
                    return { label, action: () => handleStepAnswer(opt.value) };
                });
                addQuickReplies(opts);
            } else {
                widgetInput.placeholder = getString('typePlaceholder');
            }
        }, 500);
    }

    function handleStepAnswer(value) {
        const flow = flows[widgetState.currentFlow];
        const step = flow.steps[widgetState.flowStep];

        widgetState.leadData[step.key] = value;
        widgetState.flowStep++;

        askCurrentStep();
    }

    function showFAQMenu() {
        const faqs = flows.faq.questions[widgetState.language];

        addTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(widgetState.language === 'hi' ? 'अपना सवाल चुनें:' : 'Select your question:', 'bot');

            const options = faqs.map((faq, idx) => ({
                label: faq.q,
                action: () => showFAQAnswer(idx)
            }));

            // Add "Back to menu" option
            options.push({
                label: widgetState.language === 'hi' ? '← मुख्य मेनू' : '← Main Menu',
                action: () => {
                    widgetMessages.innerHTML = '';
                    addMessage(getString('greeting'), 'bot');
                    showMainMenu();
                }
            });

            addQuickReplies(options);
        }, 500);
    }

    function showFAQAnswer(idx) {
        const faqs = flows.faq.questions[widgetState.language];
        const faq = faqs[idx];

        addTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(faq.a, 'bot');

            // Ask if they want to book
            setTimeout(() => {
                addMessage(widgetState.language === 'hi' 
                    ? 'क्या आप और मदद चाहते हैं या मेंबरशिप के बारे में जानना चाहते हैं?' 
                    : 'Would you like more help or want to know about membership?', 'bot');

                addQuickReplies([
                    { label: getString('bookTrial'), action: () => startFlow('trial') },
                    { label: getString('joinNow'), action: () => startFlow('membership') },
                    { label: widgetState.language === 'hi' ? '← वापस' : '← Back', action: showFAQMenu }
                ]);
            }, 800);
        }, 600);
    }

    // ============================================
    // HANDLE USER INPUT
    // ============================================
    function handleUserInput() {
        const text = widgetInput.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        widgetInput.value = '';

        // If in a flow with text input
        if (widgetState.currentFlow && flows[widgetState.currentFlow].steps) {
            const flow = flows[widgetState.currentFlow];
            const step = flow.steps[widgetState.flowStep];

            if (step && !step.options) {
                // Validate input
                if (step.type === 'phone' && !/^\d{10}$/.test(text.replace(/\D/g, ''))) {
                    addTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addMessage(widgetState.language === 'hi' 
                            ? 'कृपया वैध 10 अंकों का मोबाइल नंबर दें।' 
                            : 'Please enter a valid 10-digit mobile number.', 'bot');
                    }, 400);
                    return;
                }

                if (step.type === 'text' && text.length < 2) {
                    addTypingIndicator();
                    setTimeout(() => {
                        removeTypingIndicator();
                        addMessage(widgetState.language === 'hi' 
                            ? 'कृपया एक वैध नाम दर्ज करें।' 
                            : 'Please enter a valid name.', 'bot');
                    }, 400);
                    return;
                }

                widgetState.leadData[step.key] = text;
                widgetState.flowStep++;
                askCurrentStep();
            }
        }
    }

    if (widgetSend) {
        widgetSend.addEventListener('click', handleUserInput);
    }

    if (widgetInput) {
        widgetInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleUserInput();
            }
        });
    }

    // ============================================
    // SUBMIT LEAD
    // ============================================
    async function submitLead() {
        addTypingIndicator();

        // DEMO MODE: no backend on GitHub Pages, skip straight to WhatsApp
        if (window.DEMO_MODE) {
            setTimeout(() => {
                removeTypingIndicator();
                addMessage(getString('thanks'), 'bot');
                setTimeout(() => {
                    const msg = encodeURIComponent(JSON.stringify(widgetState.leadData));
                    window.open('https://wa.me/919876543210?text=' + msg, '_blank');
                }, 1500);
                setTimeout(() => {
                    widgetState.currentFlow = null;
                    widgetState.flowStep = 0;
                    widgetState.leadData = {};
                    addMessage(getString('greeting'), 'bot');
                    showMainMenu();
                }, 5000);
            }, 600);
            return;
        }

        try {
            // Honeypot check
            const honeypot = document.getElementById('hp_field');
            if (honeypot && honeypot.value) {
                console.warn('Honeypot triggered');
                return;
            }

            // Time trap check
            const formStart = widgetState.leadData._formStart || Date.now();
            if (Date.now() - formStart < 3000) {
                console.warn('Time trap triggered');
                return;
            }

            const formData = new FormData();
            formData.append('csrf_token', widgetState.csrfToken);
            formData.append('data', JSON.stringify(widgetState.leadData));
            formData.append('hp_field', '');

            // Get Turnstile token if available
            const turnstileToken = document.querySelector('[name="cf-turnstile-response"]');
            if (turnstileToken) {
                formData.append('cf-turnstile-response', turnstileToken.value);
            }

            const response = await fetch('backend/save_lead.php', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            });

            const result = await response.json();

            removeTypingIndicator();

            if (result.success) {
                addMessage(getString('thanks'), 'bot');

                // Open wa.me after short delay
                setTimeout(() => {
                    const waUrl = `backend/wame_redirect.php?lead_id=${result.lead_id}`;
                    window.open(waUrl, '_blank');
                }, 1500);

                // Reset after delay
                setTimeout(() => {
                    widgetState.currentFlow = null;
                    widgetState.flowStep = 0;
                    widgetState.leadData = {};
                    addMessage(getString('greeting'), 'bot');
                    showMainMenu();
                }, 5000);
            } else {
                addMessage(getString('error'), 'bot');
            }
        } catch (e) {
            removeTypingIndicator();
            addMessage(getString('error'), 'bot');
            console.error('Lead submission error:', e);
        }
    }

    // ============================================
    // LANGUAGE TOGGLE
    // ============================================
    if (widgetLangToggle) {
        widgetLangToggle.addEventListener('click', function() {
            widgetState.language = widgetState.language === 'en' ? 'hi' : 'en';
            this.textContent = widgetState.language === 'en' ? 'HI' : 'EN';

            // Update placeholder
            widgetInput.placeholder = getString('typePlaceholder');
        });
    }

    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================
    document.addEventListener('keydown', function(e) {
        // Escape closes widget
        if (e.key === 'Escape' && widgetState.isOpen) {
            toggleWidget();
        }
    });

    console.log('Gym T1 widget.js loaded successfully');
})();
