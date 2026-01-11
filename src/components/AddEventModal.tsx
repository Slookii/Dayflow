import { useState } from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useStore } from '../context/StoreContext';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';
import { format } from 'date-fns';

interface AddEventModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AddEventModal = ({ isOpen, onClose }: AddEventModalProps) => {
    const { t } = useSettings();
    const { addEvent, addReminder } = useStore();
    const [title, setTitle] = useState('');
    const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd HH:mm'));
    const [type, setType] = useState<'event' | 'reminder'>('event');
    const [description, setDescription] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !date) return;

        const eventDate = new Date(date);

        if (type === 'event') {
            addEvent({
                id: uuidv4(),
                title,
                date: eventDate,
                type: 'event',
                description
            });
        } else {
            addReminder({
                id: uuidv4(),
                text: title + (description ? ` - ${description}` : ''),
                completed: false,
                category: 'general'
            });
            // Also add as an event for calendar visibility if desired, or handle logic elsewhere.
            // For now, let's add it as a "reminder" type event to the calendar so it shows up.
            addEvent({
                id: uuidv4(),
                title,
                date: eventDate,
                type: 'reminder',
                description
            });
        }

        onClose();
        setTitle('');
        setDescription('');
        // Reset date to now
        setDate(format(new Date(), 'yyyy-MM-dd HH:mm'));
    };

    return (
        <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-0">
            <div className="bg-dark-surface border border-dark-border w-full max-w-sm rounded-2xl p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-10 sm:zoom-in duration-200 mb-20 sm:mb-0">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">{t('modal.add_event')}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type Selector */}
                    <div className="flex bg-dark-bg p-1 rounded-xl border border-dark-border">
                        <button
                            type="button"
                            onClick={() => setType('event')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                                type === 'event' ? "bg-dark-surface text-purple-400 shadow-sm border border-dark-border" : "text-gray-500 hover:text-white"
                            )}
                        >
                            <Calendar size={16} />
                            {t('modal.event')}
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('reminder')}
                            className={clsx(
                                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                                type === 'reminder' ? "bg-dark-surface text-green-400 shadow-sm border border-dark-border" : "text-gray-500 hover:text-white"
                            )}
                        >
                            <Clock size={16} />
                            {t('modal.reminder')}
                        </button>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{t('modal.title')}</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors"
                        />
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{t('modal.date')}</label>
                        <input
                            type="datetime-local"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors scheme-dark"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{t('modal.description')}</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={2}
                            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 transition-colors resize-none"
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl border border-dark-border text-gray-400 font-medium hover:bg-white/5 transition-colors"
                        >
                            {t('modal.cancel')}
                        </button>
                        <button
                            type="submit"
                            className={clsx(
                                "flex-1 py-3 rounded-xl font-bold text-white transition-all shadow-lg",
                                type === 'event' ? "bg-purple-500 hover:bg-purple-400 shadow-purple-500/20" : "bg-green-500 hover:bg-green-400 shadow-green-500/20"
                            )}
                        >
                            {t('modal.save')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEventModal;
