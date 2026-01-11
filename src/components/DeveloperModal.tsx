import React from 'react';
import { X, Mail, Phone, Code, User } from 'lucide-react';

interface DeveloperModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const DeveloperModal: React.FC<DeveloperModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-dark-surface border border-dark-border w-full max-w-sm rounded-2xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-primary-500/30">
                        <Code className="w-10 h-10 text-white" />
                    </div>

                    <h2 className="text-xl font-bold text-white mb-1">Desarrollador</h2>
                    <p className="text-sm text-primary-400 mb-6 uppercase tracking-wider font-semibold">Brand IA</p>

                    <div className="w-full space-y-4">
                        <div className="flex items-center gap-4 bg-dark-bg/50 p-3 rounded-xl border border-dark-border/50">
                            <div className="p-2 bg-blue-500/20 rounded-lg">
                                <User className="w-5 h-5 text-blue-400" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-gray-500">Nombre</p>
                                <p className="text-sm text-gray-200 font-medium">Romero Brandon Elias</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-dark-bg/50 p-3 rounded-xl border border-dark-border/50">
                            <div className="p-2 bg-purple-500/20 rounded-lg">
                                <Mail className="w-5 h-5 text-purple-400" />
                            </div>
                            <div className="text-left overflow-hidden">
                                <p className="text-xs text-gray-500">Correo</p>
                                <p className="text-sm text-gray-200 font-medium truncate">romerobrandon477@gmail.com</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-dark-bg/50 p-3 rounded-xl border border-dark-border/50">
                            <div className="p-2 bg-green-500/20 rounded-lg">
                                <Phone className="w-5 h-5 text-green-400" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-gray-500">Teléfono</p>
                                <p className="text-sm text-gray-200 font-medium">3804808109</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 text-xs text-gray-600">
                        © 2026 Tian Calendario
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeveloperModal;
