import React, { useEffect, useState } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { BellRing, ShieldAlert } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface PermissionGateProps {
    children: React.ReactNode;
}

const PermissionGate: React.FC<PermissionGateProps> = ({ children }) => {
    const [status, setStatus] = useState<string>('loading');
    const { t } = useSettings();

    const checkStatus = async () => {
        try {
            const perm = await LocalNotifications.checkPermissions();
            setStatus(perm.display);
        } catch (e) {
            console.error("Error checking permissions", e);
            // In web context or error, we might default to granted to not block dev, 
            // but for production app we want to be strict.
            // setStatus('granted'); 
            setStatus('denied');
        }
    };

    const requestPermission = async () => {
        try {
            const perm = await LocalNotifications.requestPermissions();
            setStatus(perm.display);
        } catch (e) {
            console.error("Error requesting permissions", e);
        }
    };

    useEffect(() => {
        checkStatus();

        // Listener for app resume might be good to re-check if user went to settings
        // But for now simple check on mount
    }, []);

    if (status === 'loading') {
        return (
            <div className="h-screen w-full bg-dark-bg flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            </div>
        );
    }

    if (status === 'granted') {
        return <>{children}</>;
    }

    return (
        <div className="h-screen w-full bg-dark-bg flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center animate-pulse">
                <BellRing className="w-10 h-10 text-red-500" />
            </div>

            <div>
                <h1 className="text-2xl font-bold text-white mb-2">
                    {t('permissions.title') || "Notifications Required"}
                </h1>
                <p className="text-gray-400 max-w-xs mx-auto">
                    {t('permissions.description') || "This app requires notifications to function correctly. We cannot alert you of important events without this permission."}
                </p>
            </div>

            <button
                onClick={requestPermission}
                className="px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-semibold shadow-lg shadow-primary-600/30 transition-all flex items-center gap-2"
            >
                <ShieldAlert className="w-5 h-5" />
                {t('permissions.enable') || "Enable Notifications"}
            </button>

            <p className="text-xs text-gray-600 max-w-xs">
                {t('permissions.note') || "If the popup doesn't appear, please enable notifications manually in your device settings."}
            </p>
        </div>
    );
};

export default PermissionGate;
