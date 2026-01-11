import { useEffect } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';

export const useNativeNotifications = () => {

    useEffect(() => {
        const init = async () => {
            // Create a channel for high priority notifications (Android)
            await LocalNotifications.createChannel({
                id: 'calendar_alerts',
                name: 'Calendar Alerts',
                description: 'Notifications for calendar events and reminders',
                importance: 5, // High
                visibility: 1, // Public
                // sound: 'beep.wav', // Removed to ensure default system sound plays if file missing
                vibration: true,
            });

            const perm = await LocalNotifications.checkPermissions();
            if (perm.display !== 'granted') {
                await LocalNotifications.requestPermissions();
            }
        };
        init();
    }, []);

    const scheduleNotification = async (title: string, body: string, id: number, date: Date) => {
        try {
            // Ensure we have permission
            const perm = await LocalNotifications.checkPermissions();
            if (perm.display !== 'granted') {
                const newPerm = await LocalNotifications.requestPermissions();
                if (newPerm.display !== 'granted') return;
            }

            await LocalNotifications.schedule({
                notifications: [
                    {
                        title,
                        body,
                        id,
                        schedule: { at: date, allowWhileIdle: true }, // allowWhileIdle is key for Android Doze
                        sound: 'default', // or custom
                        attachments: [],
                        actionTypeId: '',
                        extra: null,
                        channelId: 'calendar_alerts', // Use the high priority channel
                    }
                ]
            });
            console.log("Notification scheduled for:", date);
        } catch (e) {
            console.error("Error scheduling notification", e);
        }
    };

    return { scheduleNotification };
};
