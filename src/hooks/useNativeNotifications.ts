import { LocalNotifications } from '@capacitor/local-notifications';
import { useEffect } from 'react';

export const useNativeNotifications = () => {
    useEffect(() => {
        const setup = async () => {
            const perm = await LocalNotifications.checkPermissions();
            if (perm.display !== 'granted') {
                await LocalNotifications.requestPermissions();
            }
        };
        setup();
    }, []);

    const scheduleNotification = async (title: string, body: string, id: number, scheduleDate: Date) => {
        try {
            await LocalNotifications.schedule({
                notifications: [
                    {
                        title,
                        body,
                        id,
                        schedule: { at: scheduleDate },
                        sound: undefined,
                        attachments: undefined,
                        actionTypeId: "",
                        extra: null
                    }
                ]
            });
            console.log('Notification scheduled:', title, scheduleDate);
        } catch (error) {
            console.error('Error scheduling notification:', error);
        }
    };

    return { scheduleNotification };
};
