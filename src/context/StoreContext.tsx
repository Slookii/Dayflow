import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { CalendarEvent, ReminderItem } from '../types';

interface StoreContextType {
    events: CalendarEvent[];
    addEvent: (event: CalendarEvent) => void;
    reminders: ReminderItem[];
    addReminder: (reminder: ReminderItem) => void;
    toggleReminder: (id: string) => void;
    deleteReminder: (id: string) => void;
    deleteEvent: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error('useStore must be used within a StoreProvider');
    }
    return context;
};

// Import the hook (assuming it's in hooks folder, need to update imports)
import { useNativeNotifications } from '../hooks/useNativeNotifications';

export const StoreProvider = ({ children }: { children: ReactNode }) => {
    const { scheduleNotification } = useNativeNotifications();

    const [events, setEvents] = useState<CalendarEvent[]>(() => {
        const saved = localStorage.getItem('calendar_events');
        return saved ? JSON.parse(saved, (key, value) => key === 'date' ? new Date(value) : value) : [];
    });

    const [reminders, setReminders] = useState<ReminderItem[]>(() => {
        const saved = localStorage.getItem('reminders');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('calendar_events', JSON.stringify(events));
    }, [events]);

    useEffect(() => {
        localStorage.setItem('reminders', JSON.stringify(reminders));
    }, [reminders]);

    const addEvent = (event: CalendarEvent) => {
        setEvents(prev => [...prev, event]);
        // Schedule native notification
        if (new Date(event.date) > new Date()) {
            scheduleNotification(
                `Recordatorio: ${event.title}`,
                event.description || "Tienes un evento programado",
                // Use a safe 32-bit integer ID
                Math.floor(Math.random() * 1000000),
                new Date(event.date)
            );
        }
    };

    const deleteEvent = (id: string) => {
        setEvents(prev => prev.filter(event => event.id !== id));
    };

    const addReminder = (reminder: ReminderItem) => {
        setReminders(prev => [...prev, reminder]);
    };

    const toggleReminder = (id: string) => {
        setReminders(prev => prev.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        ));
    };

    const deleteReminder = (id: string) => {
        setReminders(prev => prev.filter(item => item.id !== id));
    }

    return (
        <StoreContext.Provider value={{ events, addEvent, reminders, addReminder, toggleReminder, deleteReminder, deleteEvent }}>
            {children}
        </StoreContext.Provider>
    );
};
