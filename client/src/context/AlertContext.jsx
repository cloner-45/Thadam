import React, { createContext, useContext, useState } from 'react';
import CustomAlert from '../components/CustomAlert';

const AlertContext = createContext();

export const useAlert = () => {
    const context = useContext(AlertContext);
    if (!context) {
        throw new Error('useAlert must be used within AlertProvider');
    }
    return context;
};

export const AlertProvider = ({ children }) => {
    const [alertState, setAlertState] = useState({
        isOpen: false,
        message: '',
        type: 'info'
    });

    const showAlert = (message, type = 'info') => {
        setAlertState({ isOpen: true, message, type });
    };

    const closeAlert = () => {
        setAlertState({ isOpen: false, message: '', type: 'info' });
    };

    return (
        <AlertContext.Provider value={{ showAlert, closeAlert }}>
            {children}
            <CustomAlert
                isOpen={alertState.isOpen}
                onClose={closeAlert}
                message={alertState.message}
                type={alertState.type}
            />
        </AlertContext.Provider>
    );
};
