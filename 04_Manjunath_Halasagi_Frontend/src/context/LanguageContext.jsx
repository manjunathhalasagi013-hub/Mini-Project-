import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Modular locale imports for all major Indian languages
import en from '../locales/en.js';
import hi from '../locales/hi.js';
import kn from '../locales/kn.js';
import ta from '../locales/ta.js';
import te from '../locales/te.js';
import mr from '../locales/mr.js';
import bn from '../locales/bn.js';
import gu from '../locales/gu.js';
import ml from '../locales/ml.js';
import pa from '../locales/pa.js';
import orLocale from '../locales/or.js';
import asLocale from '../locales/as.js';
import ur from '../locales/ur.js';

import { detectUserRegionalLanguage, DEFAULT_REGION } from '../services/locationService.js';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', region: 'Pan-India / International', flag: '🇮🇳' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', region: 'North & Central India', flag: '🇮🇳' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', region: 'Karnataka', flag: '🇮🇳' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', region: 'Tamil Nadu', flag: '🇮🇳' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', region: 'Andhra Pradesh & Telangana', flag: '🇮🇳' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', region: 'Maharashtra', flag: '🇮🇳' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', region: 'West Bengal & Tripura', flag: '🇮🇳' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', region: 'Gujarat', flag: '🇮🇳' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', region: 'Kerala', flag: '🇮🇳' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', region: 'Punjab', flag: '🇮🇳' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', region: 'Odisha', flag: '🇮🇳' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', region: 'Assam', flag: '🇮🇳' },
  { code: 'ur', label: 'Urdu', native: 'اردو', region: 'Pan-India', flag: '🇮🇳' },
];

export const translations = {
  en,
  hi,
  kn,
  ta,
  te,
  mr,
  bn,
  gu,
  ml,
  pa,
  or: orLocale,
  as: asLocale,
  ur,
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Detected regional location information
  const [detectedRegion, setDetectedRegion] = useState(() => {
    const cached = localStorage.getItem('fraudshield_detected_region');
    return cached ? JSON.parse(cached) : DEFAULT_REGION;
  });

  // Mode: 'auto' (geolocated) or 'manual' (chosen by user)
  const [isAutoLocation, setIsAutoLocation] = useState(() => {
    const savedMode = localStorage.getItem('fraudshield_lang_mode');
    return savedMode === 'auto';
  });

  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('fraudshield_lang') || 'en';
  });

  const [detectingLocation, setDetectingLocation] = useState(false);

  // Manual language selection (from Header dropdown or Settings page)
  const setManualLanguage = useCallback((code) => {
    if (!translations[code]) return;
    setLanguageState(code);
    setIsAutoLocation(false);
    localStorage.setItem('fraudshield_lang', code);
    localStorage.setItem('fraudshield_lang_mode', 'manual');
  }, []);

  // Detect and set location
  const refreshLocation = useCallback(async (forceAuto = false) => {
    setDetectingLocation(true);
    try {
      const region = await detectUserRegionalLanguage();
      setDetectedRegion(region);
      localStorage.setItem('fraudshield_detected_region', JSON.stringify(region));

      // ONLY apply regional language if explicitly requested or mode is specifically set to auto and no manual preference exists
      const savedMode = localStorage.getItem('fraudshield_lang_mode');
      const hasManualChoice = savedMode === 'manual';

      if (forceAuto || (!hasManualChoice && region?.code)) {
        if (translations[region.code]) {
          setLanguageState(region.code);
          localStorage.setItem('fraudshield_lang', region.code);
          setIsAutoLocation(true);
          localStorage.setItem('fraudshield_lang_mode', 'auto');
        }
      }
    } catch (e) {
      console.warn('Geolocation detection error:', e);
    } finally {
      setDetectingLocation(false);
    }
  }, []);

  // Initial detection on mount (non-intrusive)
  useEffect(() => {
    refreshLocation(false);
  }, [refreshLocation]);

  // Reset to auto-detected regional language
  const resetToLocationLanguage = useCallback(() => {
    setIsAutoLocation(true);
    localStorage.setItem('fraudshield_lang_mode', 'auto');
    if (detectedRegion?.code && translations[detectedRegion.code]) {
      setLanguageState(detectedRegion.code);
      localStorage.setItem('fraudshield_lang', detectedRegion.code);
    }
    refreshLocation(true);
  }, [detectedRegion, refreshLocation]);

  const t = useCallback((key) => {
    const currentDict = translations[language] || translations.en;
    return currentDict[key] || translations.en[key] || key;
  }, [language]);

  /**
   * Format number in Indian Lakhs / Crores numbering style
   * e.g., ₹1,24,920.00
   */
  const formatINR = (val) => {
    if (val === null || val === undefined || isNaN(val)) return '₹0.00';
    const num = Number(val);
    return '₹' + num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: setManualLanguage,
        setManualLanguage,
        detectedRegion,
        isAutoLocation,
        detectingLocation,
        refreshLocation,
        resetToLocationLanguage,
        t,
        formatINR,
        SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
