import React from 'react';
import { useSettings } from '../context/SettingsContext';
import type { Theme } from '../context/SettingsContext';
import { X, Moon, Sun, Trees, Droplets } from 'lucide-react';
import clsx from 'clsx';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal = ({ isOpen, onClose }: SettingsModalProps) => {
    const { language, setLanguage, theme, setTheme, t } = useSettings();

    if (!isOpen) return null;

    const themes: { id: Theme; icon: React.ReactNode; label: string; color: string }[] = [
        { id: 'default', icon: <Moon size={18} />, label: t('theme.default'), color: 'bg-blue-500' },
        { id: 'ocean', icon: <Droplets size={18} />, label: t('theme.ocean'), color: 'bg-cyan-500' },
        { id: 'sunset', icon: <Sun size={18} />, label: t('theme.sunset'), color: 'bg-rose-500' },
        { id: 'forest', icon: <Trees size={18} />, label: t('theme.forest'), color: 'bg-green-500' },
    ];

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-dark-surface border border-dark-border w-[90%] max-w-sm rounded-2xl p-5 shadow-2xl animate-in fade-in zoom-in duration-200">

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">{t('settings.title')}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Language Section */}
                <div className="mb-8">
                    <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">{t('settings.language')}</h3>
                    <div className="flex bg-dark-bg p-1 rounded-xl border border-dark-border">
                        <button
                            onClick={() => setLanguage('es')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                                language === 'es' ? "bg-dark-surface text-primary-400 shadow-sm border border-dark-border" : "text-gray-500 hover:text-white"
                            )}
                        >
                            Español
                        </button>
                        <button
                            onClick={() => setLanguage('en')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all",
                                language === 'en' ? "bg-dark-surface text-primary-400 shadow-sm border border-dark-border" : "text-gray-500 hover:text-white"
                            )}
                        >
                            English
                        </button>
                    </div>
                </div>

                {/* Theme Section */}
                <div className="mb-2">
                    <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider">{t('settings.theme')}</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {themes.map((tItem) => (
                            <button
                                key={tItem.id}
                                onClick={() => setTheme(tItem.id)}
                                className={clsx(
                                    "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                                    theme === tItem.id
                                        ? "bg-primary-500/10 border-primary-500 text-white"
                                        : "bg-dark-bg border-dark-border text-gray-400 hover:border-gray-600 hover:text-gray-200"
                                )}
                            >
                                <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center text-white shadow-sm", tItem.color)}>
                                    {tItem.icon}
                                </div>
                                <span className="text-sm font-medium">{tItem.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SettingsModal;
