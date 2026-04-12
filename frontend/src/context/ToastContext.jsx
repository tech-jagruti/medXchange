import React, { createContext, useState, useCallback } from 'react';
import ToastContainer from '../components/common/Toast/ToastContainer';

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 3000) => {
        const id = Date.now() + Math.random();
        
        // Prevent duplicate toasts with the same message within a short time
        setToasts(prevToasts => {
            if (prevToasts.some(t => t.message === message)) {
                return prevToasts;
            }
            return [...prevToasts, { id, message, type, duration }];
        });

        // Auto-remove toast after duration
        setTimeout(() => {
            removeToast(id);
        }, duration);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            <ToastContainer toasts={toasts} removeToast={removeToast} />
        </ToastContext.Provider>
    );
};
