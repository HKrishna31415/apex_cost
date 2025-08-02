import React, { useState, useRef, useEffect } from 'react';
import { type Currency, CURRENCIES, type Language, LANGUAGES } from '../types';
import { type Translation } from '../i18n';
import { GlobeIcon, DollarIcon } from './Icons';

interface HeaderProps {
    currentCurrency: Currency;
    setCurrentCurrency: (currency: Currency) => void;
    language: Language;
    setLanguage: (language: Language) => void;
    t: Translation;
}

const Header: React.FC<HeaderProps> = ({ currentCurrency, setCurrentCurrency, language, setLanguage, t }) => {
    const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
    const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
    
    const currencyDropdownRef = useRef<HTMLDivElement>(null);
    const langDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(event.target as Node)) {
                setIsCurrencyDropdownOpen(false);
            }
            if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
                setIsLangDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleCurrencyChange = (currency: Currency) => {
        setCurrentCurrency(currency);
        setIsCurrencyDropdownOpen(false);
    };

    const handleLanguageChange = (lang: Language) => {
        setLanguage(lang);
        setIsLangDropdownOpen(false);
    };

    return (
        <header className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-white">{t.costBreakdownAnalysis}</h1>
            <div className="flex items-center space-x-4">
                <div className="relative" ref={langDropdownRef}>
                    <button onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)} className="focus:outline-none" aria-label="Change language">
                        <GlobeIcon className="h-6 w-6 text-gray-400 hover:text-white transition-colors" />
                    </button>
                    {isLangDropdownOpen && (
                        <div className="absolute end-0 mt-2 w-48 bg-[#161b22] border border-gray-700 rounded-md shadow-lg z-10 py-1">
                            {LANGUAGES.map(lang => (
                                <button
                                    key={lang.code}
                                    onClick={() => handleLanguageChange(lang.code)}
                                    className={`w-full text-start px-4 py-2 text-sm ${
                                        language === lang.code
                                        ? 'bg-blue-600 text-white' 
                                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                                >
                                    {lang.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div className="relative" ref={currencyDropdownRef}>
                    <button onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)} className="focus:outline-none" aria-label="Change currency">
                        <DollarIcon className="h-6 w-6 text-gray-400 hover:text-white transition-colors" />
                    </button>
                    {isCurrencyDropdownOpen && (
                        <div className="absolute end-0 mt-2 w-56 bg-[#161b22] border border-gray-700 rounded-md shadow-lg z-10 py-1">
                            {CURRENCIES.map(currency => (
                                <button
                                    key={currency.name}
                                    onClick={() => handleCurrencyChange(currency)}
                                    className={`w-full text-start px-4 py-2 text-sm ${
                                        currentCurrency.name === currency.name 
                                        ? 'bg-blue-600 text-white' 
                                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                                >
                                    {currency.symbol} {currency.name} ({t.currencyFormat(currency.rate, currency.name)})
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
