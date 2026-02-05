const config = {
    VITE_MAPS_JAVASCRIPT_API: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000'
};

export default config;
