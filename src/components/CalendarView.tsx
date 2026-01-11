import { useState } from 'react';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday, format } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useSettings } from '../context/SettingsContext';
import AddEventModal from './AddEventModal';
import clsx from 'clsx';

const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { events, deleteEvent } = useStore();
    const { t, getLocale } = useSettings();
    const currentLocale = getLocale();

    // ... (rest of date logic)
    const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
    const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { locale: currentLocale });
    const endDate = endOfWeek(monthEnd, { locale: currentLocale });

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = eachDayOfInterval({
        start: startOfWeek(currentDate, { locale: currentLocale }),
        end: endOfWeek(currentDate, { locale: currentLocale })
    }).map(day => format(day, 'eee', { locale: currentLocale }));

    return (
        <div className="p-4 space-y-4">
            <AddEventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

            <div className="flex items-center justify-between mb-6">

                <h2 className="text-2xl font-bold capitalize text-white">
                    {format(currentDate, 'MMMM yyyy', { locale: currentLocale })}
                </h2>
                <div className="flex gap-2">
                    <button onClick={handlePrevMonth} className="p-2 rounded-full hover:bg-white/10 text-gray-300">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={handleNextMonth} className="p-2 rounded-full hover:bg-white/10 text-gray-300">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 mb-2">
                {weekDays.map(day => (
                    <div key={day} className="text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        {day}
                    </div>
                ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-y-2 gap-x-1">
                {days.map(day => {
                    const dayEvents = events.filter(e => isSameDay(new Date(e.date), day));
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isDayToday = isToday(day);

                    return (
                        <div
                            key={day.toString()}
                            className={clsx(
                                "h-14 md:h-20 rounded-xl flex flex-col items-center justify-start pt-2 relative transition-all border border-transparent",
                                !isCurrentMonth && "opacity-30",
                                isDayToday ? "bg-primary-600/20 border-primary-500/50" : "hover:bg-white/5"
                            )}
                        >
                            <span className={clsx(
                                "text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full",
                                isDayToday ? "bg-primary-500 text-white" : "text-white"
                            )}>
                                {format(day, 'd')}
                            </span>

                            {/* Event Dots */}
                            <div className="flex gap-1 mt-1 flex-wrap justify-center max-w-full px-1">
                                {dayEvents.slice(0, 3).map((event, idx) => (
                                    <div
                                        key={idx}
                                        className={clsx(
                                            "w-1.5 h-1.5 rounded-full",
                                            event.type === 'event' ? "bg-purple-400" : "bg-green-400"
                                        )}
                                    />
                                ))}
                                {dayEvents.length > 3 && (
                                    <div className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Events List for Selected Day (Simply showing upcoming for now or similar) */}
            <div className="mt-8">
                <h3 className="text-lg font-semibold text-gray-200 mb-3">{t('calendar.upcoming')}</h3>
                <div className="space-y-3">
                    {events.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            {t('calendar.no_events')}
                        </div>
                    ) : (
                        events
                            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                            .slice(0, 5) // Show next 5
                            .map(event => (
                                <div key={event.id} className="bg-dark-surface p-4 rounded-xl border border-dark-border flex items-center gap-4 justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className={clsx("w-1 h-10 rounded-full", event.type === 'event' ? "bg-purple-500" : "bg-green-500")} />
                                        <div>
                                            <h4 className="font-medium text-white">{event.title}</h4>
                                            <p className="text-sm text-gray-400">{format(new Date(event.date), "PPP - p", { locale: currentLocale })}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (window.confirm(t('modal.delete_confirm') || '¿Eliminar este evento?')) {
                                                deleteEvent(event.id);
                                            }
                                        }}
                                        className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            ))
                    )}
                </div>
            </div>

            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-20 right-4 w-14 h-14 bg-primary-500 rounded-full shadow-lg shadow-primary-500/30 flex items-center justify-center text-white hover:bg-primary-400 transition-colors z-20">
                <Plus className="w-8 h-8" />
            </button>
        </div>
    );
};

export default CalendarView;
