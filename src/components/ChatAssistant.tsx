import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Mic, MicOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ChatMessage } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { addDays, setHours, setMinutes, addMinutes, addHours } from 'date-fns';


import { SpeechRecognition } from '@capacitor-community/speech-recognition';

import { useSettings } from '../context/SettingsContext';

const ChatAssistant = () => {
    const { addEvent, addReminder, reminders, deleteReminder, events, deleteEvent } = useStore();
    const { t, language } = useSettings();
    const [input, setInput] = useState('');
    const [isListening, setIsListening] = useState(false);

    // We can't translate state easily without an effect, but initial state can use t() if component mounts fresh.
    // Ideally prompts should be handled dynamically, but for now we'll leave the initial message static or simple.
    // Alternatively, we render the welcome message dynamically if it matches the key.

    const [messages, setMessages] = useState<ChatMessage[]>([]);

    useEffect(() => {
        // Initial welcome message
        if (messages.length === 0) {
            setMessages([{
                id: 'welcome',
                role: 'assistant',
                content: t('chat.welcome'),
                timestamp: new Date()
            }]);
        }
    }, [t]); // Re-run when language changes effectively (though usually just once or we need to clear logic)
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);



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
                    prompt: t('chat.prompt_speak'),
                    partialResults: true,
                    popup: false,
                });

                SpeechRecognition.addListener('partialResults', (data: any) => {
                    if (data.matches && data.matches.length > 0) {
                        setInput(data.matches[0]);
                    }
                });
            } else {
                alert(t('chat.voice_unavailable'));
            }
        } catch (e) {
            console.error("Error iniciando voz:", e);
            alert(t('chat.voice_error'));
            setIsListening(false);
        }
    };

    // Cleanup listener on unmount
    useEffect(() => {
        return () => {
            SpeechRecognition.removeAllListeners();
        };
    }, []);

    const processThinking = async (text: string) => {
        // Simulate AI delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const lowerText = text.toLowerCase();
        let responseText = t('chat.confused');

        // Logic: Simple Regex Parsing

        // 0. NEW: Detect Relative Timers (e.g., "in 15 minutes", "in 1 hour")
        // Pattern: "avisame en 15 minutos", "alarma en 1 hora"
        const relativeMatch = lowerText.match(/(?:en|dentro de)\s+(\d+)\s*(min|minuto|minutos|hora|horas|h)/);
        if (relativeMatch) {
            const amount = parseInt(relativeMatch[1]);
            const unit = relativeMatch[2];
            let date = new Date();

            if (unit.startsWith('min')) {
                date = addMinutes(date, amount);
            } else if (unit.startsWith('hora') || unit === 'h') {
                date = addHours(date, amount);
            }

            // Extract a title
            let title = text.replace(/(?:en|dentro de)\s+(\d+)\s*(min|minuto|minutos|hora|horas|h)/gi, '').replace(/avisame|recuerdame|alarma|quiero que|cuando/gi, '').trim();
            if (!title) title = "Temporizador";

            // Clean up common connectors
            if (title.startsWith('que ')) title = title.substring(4).trim();
            if (title.startsWith('el ')) title = title.substring(3).trim();

            addEvent({
                id: uuidv4(),
                title: title,
                date: date,
                type: 'event', // Treats it as an event with notification
                description: `Temporizador creado por voz para dentro de ${amount} ${unit}`
            });

            // Format friendly time
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            responseText = t('chat.scheduled', { title, date: `hoy a las ${timeStr}` });
        }
        // 1. Detect Calendar Events (Prioritize this because it contains time info)
        else if (lowerText.includes('mañana') || lowerText.includes('hoy') || lowerText.includes('el lunes') || lowerText.includes('el martes') || lowerText.includes('el miercoles') || lowerText.includes('el jueves') || lowerText.includes('el viernes') || lowerText.includes('el sabado') || lowerText.includes('el domingo')) {
            let date = new Date();

            // Simple Date Parsing Logic
            if (lowerText.includes('mañana')) {
                date = addDays(new Date(), 1);
            }

            // Time parsing (ex: 5pm, 17:00)
            const timeMatch = lowerText.match(/(\d{1,2})(:(\d{2}))?\s*(am|pm)?/);
            if (timeMatch) {
                let hours = parseInt(timeMatch[1]);
                const minutes = timeMatch[3] ? parseInt(timeMatch[3]) : 0;
                const period = timeMatch[4];

                if (period === 'pm' && hours < 12) hours += 12;
                if (period === 'am' && hours === 12) hours = 0;

                date = setHours(date, hours);
                date = setMinutes(date, minutes);
            } else {
                // Default to 9am if no time specified
                date = setHours(date, 9);
                date = setMinutes(date, 0);
            }

            // Extract a simplified title
            const title = text.replace(/mañana|hoy|el lunes|el martes|el miercoles|el jueves|el viernes|el sabado|el domingo|a las|pm|am/gi, '').trim() || "Evento";

            addEvent({
                id: uuidv4(),
                title: title,
                date: date,
                type: 'event'
            });

            // Format friendly date
            const dateStr = date.toLocaleDateString(language === 'es' ? 'es-ES' : 'en-US', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
            responseText = t('chat.scheduled', { title, date: dateStr });
        }

        // 2. Detect Reminders / Shopping (Fallback)
        else if (lowerText.includes('comprar') || lowerText.includes('lista') || lowerText.includes('recordar') || lowerText.includes('anotar')) {
            const item = text.replace(/recordar|anotar|comprar|en la lista/gi, '').trim();
            if (item) {
                addReminder({
                    id: uuidv4(),
                    text: item,
                    completed: false,
                    category: lowerText.includes('comprar') ? 'shopping' : 'general'
                });
                responseText = t('chat.added_list', { item });
            }
        }

        // 3. Detect Deletion Commands
        else if (lowerText.includes('borrar') || lowerText.includes('eliminar') || lowerText.includes('quitar')) {
            const term = text.replace(/borrar|eliminar|quitar|de la lista|el evento|la cita|la reunión/gi, '').trim().toLowerCase();

            // Try to find an event first if explicitly requested or just strictly matching
            // We search for an event title that includes the search term
            const foundEvent = events.find(e => e.title.toLowerCase().includes(term));

            if (foundEvent) {
                deleteEvent(foundEvent.id);
                responseText = t('chat.deleted', { item: `Evento: ${foundEvent.title}` });
            } else {
                // Fallback to reminders
                const foundReminder = reminders.find(r => r.text.toLowerCase().includes(term));
                if (foundReminder) {
                    deleteReminder(foundReminder.id);
                    responseText = t('chat.deleted', { item: foundReminder.text });
                } else {
                    responseText = t('chat.not_found', { term });
                }
            }
        }

        setMessages(prev => [...prev, {
            id: uuidv4(),
            role: 'assistant',
            content: responseText,
            timestamp: new Date()
        }]);
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg: ChatMessage = {
            id: uuidv4(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        processThinking(userMsg.content);
    };

    return (
        <div className="flex flex-col h-full bg-dark-bg">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map(msg => (
                    <div
                        key={msg.id}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`
              max-w-[80%] p-3 rounded-2xl flex gap-3 text-sm leading-relaxed shadow-sm
              ${msg.role === 'user'
                                ? 'bg-primary-600 text-white rounded-tr-none'
                                : 'bg-dark-surface border border-dark-border text-gray-200 rounded-tl-none'}
            `}>
                            {msg.role === 'assistant' ? (
                                <div className="flex-shrink-0 flex flex-col items-center gap-1">
                                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="text-center">
                                        <h2 className="font-semibold text-white text-xs">Brandon</h2>
                                        <p className="text-[10px] text-primary-300">Siempre activo</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-shrink-0 mt-0.5">
                                    <User className="w-5 h-5 text-white/80" />
                                </div>
                            )}
                            <div>
                                <p>{msg.content}</p>
                                <span className="text-[10px] opacity-50 block mt-1 text-right">
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-dark-surface/80 backdrop-blur border-t border-dark-border">
                <form onSubmit={handleSend} className="flex gap-2 relative items-end">
                    <div className="relative flex-1">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isListening ? t('chat.mic_listening') : t('chat.mic_default')}
                            className={`w-full bg-dark-bg border border-dark-border rounded-full pl-4 pr-12 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors ${isListening ? 'border-red-500 animate-pulse' : ''}`}
                        />
                        <button
                            type="button"
                            onClick={startListening}
                            className={`absolute right-2 top-1.5 p-1.5 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-bounce' : 'text-gray-400 hover:text-white'}`}
                        >
                            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                        </button>
                    </div>

                    <button
                        type="submit"
                        className="p-3 bg-primary-500 rounded-full text-white hover:bg-primary-400 transition-all shadow-lg shadow-primary-500/20 mb-0.5"
                        disabled={!input.trim()}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatAssistant;
