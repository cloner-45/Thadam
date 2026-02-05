import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Shared/Navbar';
import Footer from '../components/Navigation/Footer';

const PublicLayout = ({ children }) => {
    const location = useLocation();
    const isHomePage = location.pathname === '/';

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{
                flex: 1,
                paddingTop: isHomePage ? 0 : 'clamp(70px, 12vw, 90px)'
            }}>
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default PublicLayout;
