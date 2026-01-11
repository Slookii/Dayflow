import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { es, enUS, type Locale } from 'date-fns/locale';

type Language = 'es' | 'en';
export type Theme = 'default' | 'ocean' | 'sunset' | 'forest';

interface SettingsContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    theme: Theme;
    setTheme: (theme: Theme) => void;
    t: (key: string, params?: Record<string, string>) => string;
    getLocale: () => Locale;
}

const translations = {
    es: {
        'app.title': 'Brandon',
        'nav.calendar': 'Calendario',
        'nav.assistant': 'Asistente',
        'nav.lists': 'Listas',
        'list.title': 'Mis Listas',
        'list.add_placeholder': 'Agregar tarea...',
        'list.empty': 'Lista vacía. ¡Agrega algo para comprar o hacer!',
        'chat.welcome': '¡Hola! Soy Brandon. Puedo agendar eventos o crear recordatorios. Intenta decir "Reunión mañana a las 10am".',
        'chat.placeholder': 'Escribe o habla...',
        'chat.listening': 'Escuchando...',
        'chat.always_active': 'Siempre activo',
        'settings.title': 'Configuración',
        'settings.language': 'Idioma',
        'settings.theme': 'Tema',
        'settings.close': 'Cerrar',
        'theme.default': 'Medianoche',
        'theme.ocean': 'Océano',
        'theme.sunset': 'Atardecer',
        'theme.forest': 'Bosque',
        'calendar.upcoming': 'Próximos Eventos',
        'calendar.no_events': 'No tienes eventos. Pídele al Asistente que agende uno.',
        'modal.add_event': 'Nuevo Evento o Recordatorio',
        'modal.title': 'Título',
        'modal.date': 'Fecha y Hora',
        'modal.type': 'Tipo',
        'modal.description': 'Descripción (Opcional)',
        'modal.save': 'Guardar',
        'modal.cancel': 'Cancelar',
        'modal.event': 'Evento',
        'modal.reminder': 'Recordatorio',
        'modal.delete_confirm': '¿Estás seguro de que quieres eliminar este evento?',

        // Permissions
        'permissions.title': 'Notificaciones Requeridas',
        'permissions.description': 'Esta aplicación requiere notificaciones para funcionar correctamente. No podemos avisarte de tus eventos sin este permiso.',
        'permissions.enable': 'Activar Notificaciones',
        'permissions.note': 'Si no aparece la ventana, actívalas manualmente en la configuración de tu celular.',
        'chat.voice_unavailable': 'El reconocimiento de voz no está disponible en este dispositivo.',
        'chat.voice_error': 'Error iniciando voz',
        'chat.confused': 'No estoy seguro de entender. ¿Podrías ser más específico?',
        'chat.added_list': 'He añadido "{item}" a tu lista.',
        'chat.scheduled': 'Listo, he agendado "{title}" para {date}.',
        'chat.deleted': 'He eliminado "{item}" de tu lista.',
        'chat.not_found': 'No encontré nada parecido a "{term}" en tu lista.',
        'chat.prompt_speak': 'Habla ahora...',
        'chat.mic_listening': 'Escuchando...',
        'chat.mic_default': 'Escribe o habla...',
    },
    en: {
        'app.title': 'Brandon',
        'nav.calendar': 'Calendar',
        'nav.assistant': 'Assistant',
        'nav.lists': 'Lists',
        'list.title': 'My Lists',
        'list.add_placeholder': 'Add task...',
        'list.empty': 'Empty list. Add something to buy or do!',
        'chat.welcome': 'Hi! I am Brandon. I can schedule events or create reminders. Try saying "Meeting tomorrow at 10am".',
        'chat.placeholder': 'Type or speak...',
        'chat.listening': 'Listening...',
        'chat.always_active': 'Always active',
        'settings.title': 'Settings',
        'settings.language': 'Language',
        'settings.theme': 'Theme',
        'settings.close': 'Close',
        'theme.default': 'Midnight',
        'theme.ocean': 'Ocean',
        'theme.sunset': 'Sunset',
        'theme.forest': 'Forest',
        'calendar.upcoming': 'Upcoming Events',
        'calendar.no_events': 'No events. Ask the Assistant to schedule one.',
        'modal.add_event': 'New Event or Reminder',
        'modal.title': 'Title',
        'modal.date': 'Date & Time',
        'modal.type': 'Type',
        'modal.description': 'Description (Optional)',
        'modal.save': 'Save',
        'modal.cancel': 'Cancel',
        'modal.event': 'Event',
        'modal.reminder': 'Reminder',
        'modal.delete_confirm': 'Are you sure you want to delete this event?',

        // Permissions
        'permissions.title': 'Notifications Required',
        'permissions.description': 'This app requires notifications to function correctly. We cannot alert you of important events without permission.',
        'permissions.enable': 'Enable Notifications',
        'permissions.note': 'If the popup does not appear, please enable them manually in settings.',
        'chat.voice_unavailable': 'Voice recognition is not available on this device.',
        'chat.voice_error': 'Error starting voice',
        'chat.confused': 'I am not sure I understand. Could you be more specific?',
        'chat.added_list': 'I have added "{item}" to your list.',
        'chat.scheduled': 'Done, I scheduled "{title}" for {date}.',
        'chat.deleted': 'I have removed "{item}" from your list.',
        'chat.not_found': 'I found nothing like "{term}" in your list.',
        'chat.prompt_speak': 'Speak now...',
        'chat.mic_listening': 'Listening...',
        'chat.mic_default': 'Type or speak...',
    }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) throw new Error('useSettings must be used within a SettingsProvider');
    return context;
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguage] = useState<Language>(() => {
        const saved = localStorage.getItem('language');
        return (saved === 'es' || saved === 'en') ? saved : 'es';
    });

    const [theme, setTheme] = useState<Theme>(() => {
        const saved = localStorage.getItem('theme');
        const validThemes: Theme[] = ['default', 'ocean', 'sunset', 'forest'];
        return validThemes.includes(saved as Theme) ? (saved as Theme) : 'default';
    });

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    useEffect(() => {
        localStorage.setItem('theme', theme);
        document.body.setAttribute('data-theme', theme);
    }, [theme]);

    const t = (key: string, params?: Record<string, string>) => {
        let text = translations[language][key as keyof typeof translations['es']] || key;
        if (params) {
            Object.entries(params).forEach(([k, v]) => {
                text = text.replace(`{${k}}`, v);
            });
        }
        return text;
    };

    const getLocale = () => language === 'es' ? es : enUS;

    return (
        <SettingsContext.Provider value={{ language, setLanguage, theme, setTheme, t, getLocale }}>
            {children}
        </SettingsContext.Provider>
    );
};
