const config = {
    VITE_MAPS_JAVASCRIPT_API: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    API_URL: import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:5000' : '')
};

export default config;
