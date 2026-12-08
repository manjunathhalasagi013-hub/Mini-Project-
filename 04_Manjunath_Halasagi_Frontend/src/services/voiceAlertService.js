/**
 * FraudShield AI - Regional Voice Security Alert Service
 * 
 * Uses HTML5 Web Speech API (window.speechSynthesis) to announce
 * high-risk fraud intercepts in all 13 major Indian regional languages.
 * 
 * 100% OFFLINE-COMPATIBLE: Uses OS-level native speech synthesis.
 */

export const REGIONAL_ALERT_SCRIPTS = {
  kn: {
    langCode: 'kn-IN',
    language: 'Kannada',
    text: 'ಎಚ್ಚರಿಕೆ! ಹೆಚ್ಚಿನ ಅಪಾಯದ ವಹಿವಾಟು ಪತ್ತೆಯಾಗಿದೆ. ವಹಿವಾಟನ್ನು ತಡೆಹಿಡಿಯಲಾಗಿದೆ.',
    safeText: 'ವಹಿವಾಟು ಅನುಮೋದಿಸಲಾಗಿದೆ. ಯಾವುದೇ ಅಪಾಯವಿಲ್ಲ.',
  },
  hi: {
    langCode: 'hi-IN',
    language: 'Hindi',
    text: 'सुरक्षा चेतावनी! उच्च जोखिम वाला संदिग्ध लेन-देन रोका गया है।',
    safeText: 'लेन-देन सुरक्षित पाया गया है और स्वीकृत है।',
  },
  ta: {
    langCode: 'ta-IN',
    language: 'Tamil',
    text: 'பாதுகாப்பு எச்சரிக்கை! அதிக ஆபத்துள்ள மோசடி பரிவர்த்தனை முடக்கப்பட்டது.',
    safeText: 'பரிவர்த்தனை பாதுகாப்பானது என சரிபார்க்கப்பட்டது.',
  },
  te: {
    langCode: 'te-IN',
    language: 'Telugu',
    text: 'భద్రతా హెచ్చరిక! అనుమానాస్పద మోసపూరిత లావాదేవీ నిరోధించబడింది.',
    safeText: 'లావాదేవీ సురక్షితమైనదిగా ధృవీకరించబడింది.',
  },
  mr: {
    langCode: 'mr-IN',
    language: 'Marathi',
    text: 'सुरक्षा सूचना! संशयास्पद गैरव्यवहार त्वरित रोखण्यात आला आहे.',
    safeText: 'व्यवहार सुरक्षित आणि मंजूर करण्यात आला आहे.',
  },
  bn: {
    langCode: 'bn-IN',
    language: 'Bengali',
    text: 'নিরাপত্তা সতর্কতা! উচ্চ ঝুঁকির প্রতারণামূলক লেনদেন আটকানো হয়েছে।',
    safeText: 'লেনদেন নিরাপদ এবং অনুমোদিত হয়েছে।',
  },
  gu: {
    langCode: 'gu-IN',
    language: 'Gujarati',
    text: 'સુરક્ષા ચેતવણી! શંકાસ્પદ છેતરપિંડી વ્યવહાર અટકાવવામાં આવ્યો છે.',
    safeText: 'વ્યવહાર સુરક્ષિત જણાયો છે અને મંજૂર થયો છે.',
  },
  ml: {
    langCode: 'ml-IN',
    language: 'Malayalam',
    text: 'സുരക്ഷാ മുന്നറിയിപ്പ്! ഉയർന്ന അപകടസാധ്യതയുള്ള തട്ടിപ്പ് ഇടപാട് തടഞ്ഞു.',
    safeText: 'ഇടപാട് സുരക്ഷിതമായി സ്ഥിരീകരിച്ചു.',
  },
  pa: {
    langCode: 'pa-IN',
    language: 'Punjabi',
    text: 'ਸੁਰੱਖਿਆ ਚੇਤਾਵਨੀ! ਉੱਚ ਜੋਖਮ ਵਾਲਾ ਧੋਖਾਧੜੀ ਲੈਣ-ਦੇਣ ਰੋਕ ਦਿੱਤਾ ਗਿਆ ਹੈ।',
    safeText: 'ਲੈਣ-ਦੇਣ ਸੁਰੱਖਿਅਤ ਪਾਇਆ ਗਿਆ ਹੈ।',
  },
  or: {
    langCode: 'or-IN',
    language: 'Odia',
    text: 'ସୁରକ୍ଷା ଚେତାବନୀ! ଉଚ୍ଚ ବିପଦପୂର୍ଣ୍ଣ ଠକେଇ କାରବାର ଅଟକାଯାଇଛି।',
    safeText: 'କାରବାର ସୁରକ୍ଷିତ ଏବଂ ଅନୁମୋଦିତ ହୋଇଛି।',
  },
  as: {
    langCode: 'as-IN',
    language: 'Assamese',
    text: 'নিৰাপত্তা সতৰ্কবাণী! উচ্চ বিপদজনক প্ৰৱঞ্চনামূলক লেনদেন প্ৰতিৰোধ কৰা হৈছে।',
    safeText: 'লেনদেন সুৰক্ষিত বুলি প্ৰমাণিত হৈছে।',
  },
  ur: {
    langCode: 'ur-IN',
    language: 'Urdu',
    text: 'سیکیورٹی انتباہ! مشکوک دھوکہ دہی کا لین دین روک دیا گیا ہے۔',
    safeText: 'لین دین محفوظ اور منظور شدہ ہے۔',
  },
  en: {
    langCode: 'en-IN',
    language: 'English',
    text: 'Security Alert! High-risk fraudulent transaction intercepted and held.',
    safeText: 'Transaction verified as legitimate and cleared.',
  },
};

class VoiceAlertService {
  constructor() {
    this.isEnabled = localStorage.getItem('fraudshield_voice_enabled') !== 'false';
  }

  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  toggleVoice() {
    this.isEnabled = !this.isEnabled;
    localStorage.setItem('fraudshield_voice_enabled', this.isEnabled ? 'true' : 'false');
    return this.isEnabled;
  }

  getVoiceState() {
    return this.isEnabled;
  }

  stop() {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Announces an alert for an intercepted transaction
   * @param {string} langCode - e.g. 'kn', 'hi', 'en'
   * @param {boolean} isFraud - whether the transaction was flagged as fraud
   */
  speakAlert(langCode = 'en', isFraud = true) {
    if (!this.isEnabled || !this.isSupported()) return;

    this.stop(); // cancel any active speech

    const langData = REGIONAL_ALERT_SCRIPTS[langCode] || REGIONAL_ALERT_SCRIPTS.en;
    const alertMessage = isFraud ? langData.text : langData.safeText;

    const utterance = new SpeechSynthesisUtterance(alertMessage);
    utterance.lang = langData.langCode;
    utterance.rate = 0.95; // slightly slower for clear security announcements
    utterance.pitch = isFraud ? 1.05 : 1.0;

    // Try finding matching native voice installed in OS
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(
      (v) => v.lang.startsWith(langData.langCode) || v.lang.startsWith(langCode)
    );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}

export const voiceAlertService = new VoiceAlertService();
export default voiceAlertService;
