/* ============================================
   CROSSCLOUDAI GYM T1 - CHATFLOW.JS
   Decision Tree Logic - Rule Based (Zero LLM API Cost)
   Language Toggle, FAQ Matching, Lead Flows
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // DECISION TREE ENGINE
    // ============================================
    const ChatFlowEngine = {

        // Keyword-based FAQ matching
        matchFAQ(input, language) {
            const faqs = window.widgetFlows?.faq?.questions?.[language] || [];
            const lowerInput = input.toLowerCase();

            let bestMatch = null;
            let bestScore = 0;

            faqs.forEach((faq, idx) => {
                const qWords = faq.q.toLowerCase().split(/\s+/);
                const inputWords = lowerInput.split(/\s+/);

                let score = 0;
                inputWords.forEach(word => {
                    if (word.length > 2 && qWords.some(qw => qw.includes(word) || word.includes(qw))) {
                        score += 1;
                    }
                });

                // Boost for exact phrase match
                if (faq.q.toLowerCase().includes(lowerInput) || lowerInput.includes(faq.q.toLowerCase())) {
                    score += 5;
                }

                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = { faq, idx };
                }
            });

            return bestScore >= 1 ? bestMatch : null;
        },

        // Detect intent from free text
        detectIntent(input) {
            const lower = input.toLowerCase();

            const intents = {
                membership: ['membership', 'join', 'plan', 'price', 'cost', 'fee', 'package', 'subscribe', 'enroll'],
                trial: ['trial', 'free', 'demo', 'try', 'test', 'visit', 'experience'],
                trainer: ['trainer', 'coach', 'personal', 'pt', 'instructor'],
                timetable: ['time', 'schedule', 'class', 'timing', 'when', 'timetable'],
                contact: ['contact', 'call', 'phone', 'address', 'location', 'reach'],
                faq: ['faq', 'question', 'help', 'info', 'about', 'what', 'how']
            };

            for (const [intent, keywords] of Object.entries(intents)) {
                if (keywords.some(kw => lower.includes(kw))) {
                    return intent;
                }
            }

            return 'general';
        },

        // Get greeting based on time of day
        getTimeGreeting(language) {
            const hour = new Date().getHours();

            if (language === 'hi') {
                if (hour < 12) return 'सुप्रभात!';
                if (hour < 17) return 'नमस्ते!';
                return 'शुभ संध्या!';
            }

            if (hour < 12) return 'Good morning!';
            if (hour < 17) return 'Good afternoon!';
            return 'Good evening!';
        },

        // Validate phone number (Indian format)
        validatePhone(phone) {
            const cleaned = phone.replace(/\D/g, '');
            return /^[6-9]\d{9}$/.test(cleaned);
        },

        // Validate email
        validateEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },

        // Sanitize input
        sanitize(input) {
            if (typeof input !== 'string') return '';
            return input
                .replace(/[<>]/g, '')
                .replace(/javascript:/gi, '')
                .replace(/on\w+=/gi, '')
                .trim()
                .substring(0, 500);
        },

        // Rate limit check (client-side)
        checkRateLimit() {
            const key = 'gym_widget_messages';
            const now = Date.now();
            const windowMs = 60000; // 1 minute
            const maxMessages = 10;

            let history = JSON.parse(localStorage.getItem(key) || '[]');
            history = history.filter(t => now - t < windowMs);

            if (history.length >= maxMessages) {
                return false;
            }

            history.push(now);
            localStorage.setItem(key, JSON.stringify(history));
            return true;
        }
    };

    // ============================================
    // FLOW DEFINITIONS (Extended)
    // ============================================
    window.widgetFlows = {

        membership: {
            id: 'membership',
            type: 'lead',
            table: 'leads',
            steps: [
                {
                    key: 'interest',
                    question: { en: 'What type of membership interests you?', hi: 'आप किस तरह की मेंबरशिप में दिलचस्पी रखते हैं?' },
                    options: [
                        { value: 'monthly', label: { en: 'Monthly - Rs. 2,999', hi: 'मासिक - Rs. 2,999' } },
                        { value: 'quarterly', label: { en: 'Quarterly - Rs. 7,999', hi: 'त्रैमासिक - Rs. 7,999' } },
                        { value: 'annual', label: { en: 'Annual - Rs. 24,999', hi: 'वार्षिक - Rs. 24,999' } },
                        { value: 'personal_training', label: { en: 'Personal Training', hi: 'पर्सनल ट्रेनिंग' } }
                    ]
                },
                {
                    key: 'goal',
                    question: { en: 'What is your fitness goal?', hi: 'आपका फिटनेस गोल क्या है?' },
                    options: [
                        { value: 'weight_loss', label: { en: 'Weight Loss', hi: 'वजन कम करना' } },
                        { value: 'muscle_gain', label: { en: 'Muscle Gain', hi: 'मसल गेन' } },
                        { value: 'general_fitness', label: { en: 'General Fitness', hi: 'सामान्य फिटनेस' } },
                        { value: 'strength', label: { en: 'Strength Training', hi: 'स्ट्रेंथ ट्रेनिंग' } },
                        { value: 'endurance', label: { en: 'Endurance', hi: 'एंड्योरेंस' } }
                    ]
                },
                {
                    key: 'timing',
                    question: { en: 'What time do you prefer?', hi: 'आपको किस समय जिम आना पसंद है?' },
                    options: [
                        { value: 'morning', label: { en: 'Morning (6AM-12PM)', hi: 'सुबह (6AM-12PM)' } },
                        { value: 'afternoon', label: { en: 'Afternoon (12PM-5PM)', hi: 'दोपहर (12PM-5PM)' } },
                        { value: 'evening', label: { en: 'Evening (5PM-10PM)', hi: 'शाम (5PM-10PM)' } },
                        { value: 'anytime', label: { en: 'Anytime', hi: 'कभी भी' } }
                    ]
                },
                {
                    key: 'name',
                    question: { en: 'Please enter your name:', hi: 'कृपया अपना नाम बताएं:' },
                    type: 'text',
                    validate: (val) => val.length >= 2
                },
                {
                    key: 'phone',
                    question: { en: 'Please enter your WhatsApp number:', hi: 'कृपया अपना WhatsApp नंबर दें:' },
                    type: 'phone',
                    validate: (val) => ChatFlowEngine.validatePhone(val)
                }
            ]
        },

        trial: {
            id: 'trial',
            type: 'trial',
            table: 'trials',
            steps: [
                {
                    key: 'trial_confirm',
                    question: { en: 'Would you like to book a FREE trial session?', hi: 'क्या आप फ्री ट्रायल सेशन बुक करना चाहेंगे?' },
                    options: [
                        { value: 'yes', label: { en: 'Yes, book now!', hi: 'हाँ, अभी बुक करें!' } },
                        { value: 'no', label: { en: 'Maybe later', hi: 'शायद बाद में' } }
                    ]
                },
                {
                    key: 'trial_date',
                    question: { en: 'Which date works for you? (Format: DD-MM-YYYY)', hi: 'कौन सी तारीख सही रहेगी? (DD-MM-YYYY)' },
                    type: 'date',
                    validate: (val) => {
                        const date = new Date(val.split('-').reverse().join('-'));
                        const today = new Date();
                        today.setHours(0,0,0,0);
                        return date >= today;
                    }
                },
                {
                    key: 'time_slot',
                    question: { en: 'Preferred time slot?', hi: 'पसंदीदा समय स्लॉट?' },
                    options: [
                        { value: 'morning', label: { en: 'Morning (6AM-10AM)', hi: 'सुबह (6AM-10AM)' } },
                        { value: 'afternoon', label: { en: 'Afternoon (12PM-4PM)', hi: 'दोपहर (12PM-4PM)' } },
                        { value: 'evening', label: { en: 'Evening (5PM-9PM)', hi: 'शाम (5PM-9PM)' } }
                    ]
                },
                {
                    key: 'name',
                    question: { en: 'Your name?', hi: 'आपका नाम?' },
                    type: 'text',
                    validate: (val) => val.length >= 2
                },
                {
                    key: 'phone',
                    question: { en: 'Your phone number?', hi: 'आपका फोन नंबर?' },
                    type: 'phone',
                    validate: (val) => ChatFlowEngine.validatePhone(val)
                }
            ]
        },

        faq: {
            id: 'faq',
            type: 'info',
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
                    { q: 'Are trainers certified?', a: 'All our trainers are ACE/NSCA certified with 5+ years experience.' },
                    { q: 'Do you have showers?', a: 'Yes, clean shower facilities with hot water available.' },
                    { q: 'Is there WiFi?', a: 'Yes, free high-speed WiFi for all members.' },
                    { q: 'Can I bring a guest?', a: 'Yes, one guest pass per month with annual membership.' }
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
                    { q: 'क्या ट्रेनर्स सर्टिफाइड हैं?', a: 'सभी ट्रेनर्स ACE/NSCA सर्टिफाइड हैं, 5+ साल का अनुभव।' },
                    { q: 'क्या शावर की सुविधा है?', a: 'हाँ, गर्म पानी के साथ साफ शावर सुविधा।' },
                    { q: 'क्या WiFi है?', a: 'हाँ, सभी मेंबर्स के लिए फ्री हाई-स्पीड WiFi।' },
                    { q: 'क्या मैं मेहमान ला सकता हूँ?', a: 'हाँ, वार्षिक मेंबरशिप के साथ हर महीने एक गेस्ट पास।' }
                ]
            }
        }
    };

    // ============================================
    // EXPORT ENGINE
    // ============================================
    window.ChatFlowEngine = ChatFlowEngine;

    console.log('Gym T1 chatflow.js loaded successfully');
})();
