import React from 'react';
import Navbar from '../components/Shared/Navbar';

const AuthenticatedLayout = ({ children }) => {
    return (
        <div style={{ minHeight: '100vh' }}>
            <Navbar />
            <main style={{ paddingTop: 'clamp(60px, 10vw, 80px)', minHeight: 'calc(100vh - 60px)' }}>
                {children}
            </main>
        </div>
    );
};

export default AuthenticatedLayout;
