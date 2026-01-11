export interface CalendarEvent {
    id: string;
    title: string;
    date: Date;
    description?: string;
    type: 'event' | 'reminder';
}

export interface ReminderItem {
    id: string;
    text: string;
    completed: boolean;
    category?: 'shopping' | 'general';
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}
