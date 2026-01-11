import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { useSettings } from '../context/SettingsContext';
import { Check, Trash2, Plus, Mic, MicOff } from 'lucide-react';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

const ReminderList = () => {
    const { reminders, addReminder, toggleReminder, deleteReminder } = useStore();
    const { t, language } = useSettings();
    const [newReminder, setNewReminder] = useState('');
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        return () => {
            SpeechRecognition.removeAllListeners();
        };
    }, []);

    const startListening = async () => {
        try {
            const { available } = await SpeechRecognition.available();
            if (available) {
                const perm = await SpeechRecognition.checkPermissions();
                if (perm.speechRecognition !== 'granted') {
                    await SpeechRecognition.requestPermissions();
                }

                setIsListening(true);
                await SpeechRecognition.start({
                    language: language === 'es' ? "es-ES" : "en-US",
                    maxResults: 1,
                    prompt: t('chat.prompt_speak') || "Escuchando...", // Reuse chat key or fallback
                    partialResults: true,
                    popup: false,
                });

                SpeechRecognition.addListener('partialResults', (data: any) => {
                    if (data.matches && data.matches.length > 0) {
                        setNewReminder(data.matches[0]);
                    }
                });
            } else {
                alert(t('chat.voice_unavailable'));
            }
        } catch (e) {
            console.error("Error voice:", e);
            setIsListening(false);
        }
    };

    const stopListening = async () => {
        await SpeechRecognition.stop();
        setIsListening(false);
    };

    const handleMicClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newReminder.trim()) return;
        addReminder({
            id: uuidv4(),
            text: newReminder,
            completed: false,
            category: 'general'
        });
        setNewReminder('');
    };

    return (
        <div className="p-4 h-full flex flex-col">
            <h2 className="text-2xl font-bold text-white mb-6">{t('list.title')}</h2>

            {/* Add Input */}
            <form onSubmit={handleAdd} className="flex gap-2 mb-6">
                <div className="relative flex-1">
                    <input
                        type="text"
                        value={newReminder}
                        onChange={(e) => setNewReminder(e.target.value)}
                        placeholder={isListening ? (t('chat.mic_listening') || "Escuchando...") : t('list.add_placeholder')}
                        className={`w-full bg-dark-surface border border-dark-border rounded-xl pl-4 pr-12 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors ${isListening ? 'border-primary-500 animate-pulse' : ''}`}
                    />
                    <button
                        type="button"
                        onClick={handleMicClick}
                        className={`absolute right-2 top-1.5 p-1.5 rounded-lg transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}
                    >
                        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                </div>

                <button
                    type="submit"
                    className="bg-primary-500 p-3 rounded-xl text-white hover:bg-primary-400 disabled:opacity-50"
                    disabled={!newReminder.trim()}
                >
                    <Plus className="w-6 h-6" />
                </button>
            </form>

            {/* Lists */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {reminders.length === 0 && (
                    <div className="text-center py-10 text-gray-500">
                        {t('list.empty')}
                    </div>
                )}
                {reminders.map(item => (
                    <div
                        key={item.id}
                        className="group flex items-center justify-between bg-dark-surface p-3 rounded-xl border border-dark-border hover:border-gray-600 transition-colors"
                    >
                        <div className="flex items-center gap-3 flex-1">
                            <button
                                onClick={() => toggleReminder(item.id)}
                                className={clsx(
                                    "w-6 h-6 rounded-lg border flex items-center justify-center transition-all",
                                    item.completed ? "bg-green-500 border-green-500" : "border-gray-500 hover:border-primary-400"
                                )}
                            >
                                {item.completed && <Check className="w-4 h-4 text-white" />}
                            </button>
                            <span className={clsx(
                                "text-md transition-all break-all",
                                item.completed ? "text-gray-500 line-through" : "text-white"
                            )}>
                                {item.text}
                            </span>
                        </div>
                        <button
                            onClick={() => deleteReminder(item.id)}
                            className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReminderList;
