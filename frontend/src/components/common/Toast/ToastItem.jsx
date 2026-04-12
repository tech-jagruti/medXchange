import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { motion } from 'framer-motion';

const icons = {
    success: <CheckCircle className="w-5 h-5 text-white" />,
    error: <XCircle className="w-5 h-5 text-white" />,
    warn: <AlertTriangle className="w-5 h-5 text-white" />,
    info: <Info className="w-5 h-5 text-white" />,
};

const bgColors = {
    success: 'bg-[#22C55E]', // Green
    error: 'bg-[#EF4444]',   // Red
    warn: 'bg-[#F59E0B]',   // Orange/Yellow
    info: 'bg-[#3B82F6]',   // Blue
};

const ToastItem = ({ message, type, duration, onClose }) => {
    const [progress, setProgress] = useState(100);

    useEffect(() => {
        const interval = 10;
        const step = (interval / duration) * 100;
        const timer = setInterval(() => {
            setProgress((prev) => Math.max(0, prev - step));
        }, interval);

        return () => clearInterval(timer);
    }, [duration]);

    return (
        <div className={`${bgColors[type] || bgColors.info} text-white p-4 rounded-xl shadow-2xl min-w-[300px] max-w-md flex flex-col relative overflow-hidden group`}>
            <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                    {icons[type] || icons.info}
                </div>
                <div className="flex-1 text-sm font-medium pr-6">
                    {message}
                </div>
                <button 
                    onClick={onClose}
                    className="absolute top-3 right-3 opacity-70 hover:opacity-100 transition-opacity"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
            
            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-white/30 w-full">
                <motion.div 
                    initial={{ width: '100%' }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "linear" }}
                    className="h-full bg-white/60"
                />
            </div>
        </div>
    );
};

export default ToastItem;
