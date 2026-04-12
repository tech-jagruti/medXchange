import { useContext } from 'react';
import { ToastContext } from '../context/ToastContext';

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    
    // Helper methods for ease of use
    const toast = {
        success: (message, duration) => context.addToast(message, 'success', duration),
        error: (message, duration) => context.addToast(message, 'error', duration),
        warn: (message, duration) => context.addToast(message, 'warn', duration),
        info: (message, duration) => context.addToast(message, 'info', duration),
    };

    return toast;
};
