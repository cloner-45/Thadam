import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Navigation, MessageSquare, X, AlertOctagon, CloudRain, LogOut, Map, ArrowRight } from 'lucide-react';
import axios from 'axios';
import RouteMap from '../components/Map/RouteMap';
import ParkingFeedbackModal from '../components/Driver/ParkingFeedbackModal';
import ShiftSelector from '../components/Driver/ShiftSelector';
import IncidentModal from '../components/Driver/IncidentModal';
import Timer from '../components/Driver/Timer';
import OrderList from '../components/Driver/OrderList';
import RouteCompletionModal from '../components/Driver/RouteCompletionModal';
import CustomAlert from '../components/CustomAlert';
import DriverNavTabs from '../components/Driver/DriverNavTabs';

const DriverDashboard = () => {
    // Data State
    const [route, setRoute] = useState(null);
    const [user, setUser] = useState({});
    const [shifts, setShifts] = useState([]);

    // UI State
    const [activeStopIndex, setActiveStopIndex] = useState(0);
    const [currentLoc, setCurrentLoc] = useState({ lat: 13.0827, lng: 80.2707 });
    const [focusMode, setFocusMode] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [locationWatchId, setLocationWatchId] = useState(null);
    const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
    const hasInitializedLocation = useRef(false);
    const hasExplainedRationale = useRef(false);

    // Haversine formula
    const getDistanceKm = (loc1, loc2) => {
        if (!loc1 || !loc2 || !loc1.lat || !loc2.lat) return Infinity;
        const R = 6371;
        const dLat = (loc2.lat - loc1.lat) * Math.PI / 180;
        const dLng = (loc2.lng - loc1.lng) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(loc1.lat * Math.PI / 180) * Math.cos(loc2.lat * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const [showParkingModal, setShowParkingModal] = useState(false);
    const [showCompletionModal, setShowCompletionModal] = useState(false);
    const [reportType, setReportType] = useState(null);

    const [alertState, setAlertState] = useState({ isOpen: false, message: '', type: 'info' });
    const showAlert = (message, type = 'info') => setAlertState({ isOpen: true, message, type });
    const closeAlert = () => setAlertState({ isOpen: false, message: '', type: 'info' });

    const [showChat, setShowChat] = useState(false);
    const [chatQuery, setChatQuery] = useState('');
    const [chatHistory, setChatHistory] = useState([
        { type: 'bot', text: 'Hi! I am your route assistant.' }
    ]);
    const [chatLoading, setChatLoading] = useState(false);

    useEffect(() => {
        fetchData();
        startLocationTracking();
        const interval = setInterval(fetchData, 5000);
        return () => {
            clearInterval(interval);
            if (locationWatchId) navigator.geolocation.clearWatch(locationWatchId);
        };
    }, []);

    const getLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error("Geolocation is not supported."));
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setCurrentLoc({ lat: position.coords.latitude, lng: position.coords.longitude });
                    setLocationPermissionDenied(false);
                    resolve(position);
                },
                (error) => {
                    setLocationPermissionDenied(true);
                    reject(error);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        });
    };

    const startLocationTracking = () => {
        if (!navigator.geolocation) return;
        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                setCurrentLoc({ lat: position.coords.latitude, lng: position.coords.longitude });
                axios.post('http://localhost:5000/api/driver/location', {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                }).catch(err => console.error("Failed to persist location:", err));
            },
            (err) => console.error(err),
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
        setLocationWatchId(watchId);
    };

    const stopLocationTracking = () => {
        if (locationWatchId) {
            navigator.geolocation.clearWatch(locationWatchId);
            setLocationWatchId(null);
        }
    };

    const fetchData = async () => {
        try {
            const [routeRes, metricsRes, shiftsRes] = await Promise.all([
                axios.get('http://localhost:5000/api/driver/my-route'),
                axios.get('http://localhost:5000/api/driver/metrics'),
                axios.get('http://localhost:5000/api/driver/shifts')
            ]);

            setRoute(routeRes.data);
            setUser(metricsRes.data);
            setShifts(shiftsRes.data);

            if (routeRes.data?.startTime) {
                setStartTime(routeRes.data.startTime);
                setFocusMode(true);
            }

            if (routeRes.data?.stops) {
                const index = routeRes.data.stops.findIndex(s => s.status === 'pending');
                const nextStopIndex = index !== -1 ? index : routeRes.data.stops.length;
                setActiveStopIndex(nextStopIndex);

                if (!focusMode && !hasInitializedLocation.current) {
                    if (routeRes.data.stops[nextStopIndex]) {
                        setCurrentLoc(routeRes.data.stops[nextStopIndex].coordinates);
                    } else if (routeRes.data.stops[0]) {
                        setCurrentLoc(routeRes.data.stops[0].coordinates);
                    }
                    hasInitializedLocation.current = true;
                }
            }

            if (routeRes.data && !hasExplainedRationale.current) {
                hasExplainedRationale.current = true;
                handleChatSubmit(null, "Why was I assigned this route?", routeRes.data);
            }
        } catch (err) { console.error(err); }
    };

    const handleChatSubmit = async (e, manualQuery, manualRouteCtx) => {
        if (e) e.preventDefault();
        const query = manualQuery || chatQuery;
        if (!query) return;

        if (!manualQuery) {
            setChatHistory(prev => [...prev, { type: 'user', text: query }]);
            setChatQuery('');
        }

        setChatLoading(true);
        try {
            const ctx = manualRouteCtx || route;
            const res = await axios.post('http://localhost:5000/api/driver/chat', {
                message: query,
                context: {
                    routeId: ctx?._id,
                    rationale: ctx?.rationale,
                    currentZone: user.currentZone,
                    userLoad: user.workloadScore
                }
            });
            setChatHistory(prev => [...prev, { type: 'bot', text: res.data.reply }]);
        } catch (err) {
            setChatHistory(prev => [...prev, { type: 'bot', text: "Sorry, I'm offline right now." }]);
        } finally {
            setChatLoading(false);
        }
    };

    const handleFocusStart = async () => {
        if (!route || !route._id) {
            showAlert("No Route Assigned! Cannot start delivery.", 'error');
            return;
        }

        try { await getLocation(); } catch (e) { console.warn(e); }

        try {
            const res = await axios.post('http://localhost:5000/api/driver/focus/start', { lotId: route._id });
            setStartTime(res.data.startTime);
            setFocusMode(true);
            startLocationTracking();
        } catch (err) {
            showAlert(`Failed to start focus mode: ${err.response?.data?.msg || err.message}`, 'error');
        }
    };

    const handleDeliveryComplete = async (feedback) => {
        setShowParkingModal(false);
        const updatedStops = [...route.stops];
        updatedStops[activeStopIndex].status = 'completed';
        setRoute({ ...route, stops: updatedStops });
        setUser(prev => ({ ...prev, pointsScored: (prev.pointsScored || 0) + 50 }));

        try {
            await axios.post(`http://localhost:5000/api/driver/stop/${route._id}/${activeStopIndex}/complete`, feedback);
            if (activeStopIndex >= route.stops.length - 1) {
                setShowCompletionModal(true);
            } else {
                setActiveStopIndex(prev => prev + 1);
            }
        } catch (err) { console.error(err); }
    };

    const handleFinalizeTrip = async (surveyData) => {
        try {
            await axios.post(`http://localhost:5000/api/driver/trip/${route._id}/finalize`, surveyData);
            setShowCompletionModal(false);
            setFocusMode(false);
            showAlert("Trip Completed! Great Job.", 'success');
            setTimeout(() => window.location.reload(), 2000);
        } catch (err) { console.error(err); }
    };

    const handleRouteOptimization = (optimizedPendingStops) => {
        const completedStops = route.stops.filter((s, i) => s.status === 'completed' || i < activeStopIndex);
        const newStops = [...completedStops, ...optimizedPendingStops];
        setRoute({ ...route, stops: newStops });
    };

    const completedCount = route?.stops?.filter(s => s.status === 'completed').length || 0;
    const totalCount = route?.stops?.length || 0;
    const progress = totalCount ? (completedCount / totalCount) * 100 : 0;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container"
            style={{ paddingBottom: '6rem', minHeight: '100vh', position: 'relative' }}
        >
            {/* Headers Area */}
            <AnimatePresence>
                {!focusMode && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: 'hidden' }}
                    >
                        <DriverNavTabs />

                        <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: 'clamp(1.2rem, 5vw, 1.5rem)', background: 'linear-gradient(to right, var(--primary), #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    Hello, {user.name?.split(' ')[0]}
                                </h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Ready to roll?</p>
                            </div>
                            <div className="badge badge-blue" style={{ height: 'fit-content' }}>
                                {user.pointsScored || 0} pts
                            </div>
                        </div>

                        {/* Metrics Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div className="glass-card" style={{ padding: '0.75rem' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Burden Ratio</p>
                                <div className="flex" style={{ gap: '0.5rem' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{user.burdenRatio?.toFixed(2)}</h3>
                                    <span style={{ fontSize: '0.65rem', color: user.burdenRatio > 1.2 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
                                        {user.burdenRatio > 1.2 ? 'High' : 'Good'}
                                    </span>
                                </div>
                            </div>
                            <div className="glass-card" style={{ padding: '0.75rem' }}>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Progress</p>
                                <div style={{ width: '100%', background: '#e2e8f0', borderRadius: '99px', height: '4px', marginTop: '0.5rem' }}>
                                    <div style={{ width: `${progress}%`, background: 'var(--accent-success)', height: '100%', borderRadius: '99px' }}></div>
                                </div>
                                <h3 style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>{progress.toFixed(0)}%</h3>
                            </div>
                        </div>

                        <div style={{ marginBottom: '1rem', textAlign: 'right' }}>
                            <button
                                onClick={getLocation}
                                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: 'auto' }}
                            >
                                <Map size={12} /> Get Location
                            </button>
                        </div>

                        <ShiftSelector shifts={shifts} setShifts={setShifts} />

                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            className="btn-primary"
                            style={{ width: '100%', padding: '1rem', marginTop: '1rem', marginBottom: '2rem' }}
                            onClick={handleFocusStart}
                        >
                            <Navigation size={18} /> START DELIVERY
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FOCUS MODE HEADER */}
            {focusMode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <Timer startTime={startTime} />
                    <button
                        onClick={() => { setFocusMode(false); stopLocationTracking(); }}
                        style={{ background: 'rgba(0,0,0,0.05)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '0.4rem 0.8rem', borderRadius: '8px', fontSize: '0.8rem' }}
                    >
                        Exit Focus
                    </button>
                </div>
            )}

            {/* MAP AREA */}
            <div style={{ height: focusMode ? '60vh' : '40vh', marginBottom: '1rem', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <RouteMap
                    currentLoc={currentLoc}
                    stops={route?.stops}
                    activeStopIndex={activeStopIndex}
                    onOptimized={handleRouteOptimization}
                />
            </div>

            {/* CURRENT STOP CARD */}
            <AnimatePresence mode='wait'>
                {route?.stops?.[activeStopIndex] ? (
                    <motion.div
                        key={activeStopIndex}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        className="glass-card"
                        style={{ padding: '1rem', borderLeft: '4px solid var(--primary)' }}
                    >
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Next Drop</p>
                        <h3 style={{ margin: '0.2rem 0', fontSize: '1.1rem' }}>{route.stops[activeStopIndex].address}</h3>

                        <div style={{ marginTop: '1rem' }}>
                            {(() => {
                                const dist = getDistanceKm(currentLoc, route.stops[activeStopIndex].coordinates);
                                const isNear = dist <= 0.1;
                                return (
                                    <>
                                        <button
                                            onClick={() => isNear && setShowParkingModal(true)}
                                            className="btn-primary"
                                            style={{ width: '100%', opacity: isNear ? 1 : 0.6 }}
                                            disabled={!isNear}
                                        >
                                            {isNear ? 'Confirm Delivery' : `${(dist * 1000).toFixed(0)}m away`}
                                        </button>
                                        {!isNear && <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>Get closer to confirm</p>}
                                    </>
                                );
                            })()}
                        </div>
                    </motion.div>
                ) : (
                    <div className="glass-card" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                        <p>No active deliveries.</p>
                    </div>
                )}
            </AnimatePresence>

            {/* ROUTE DETAILS */}
            <div style={{ marginTop: '2rem' }}>
                <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>Route Plan</h4>
                <OrderList stops={route?.stops} activeIndex={activeStopIndex} />
            </div>

            {/* INCIDENTS - Flex for mobile */}
            {!focusMode && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                    {[
                        { type: 'weather', icon: <CloudRain size={20} color="#3b82f6" />, label: 'Weather' },
                        { type: 'breakdown', icon: <AlertOctagon size={20} color="#ef4444" />, label: 'Breakdown' },
                        { type: 'resign', icon: <LogOut size={20} color="#64748b" />, label: 'Resign' }
                    ].map(item => (
                        <button
                            key={item.type}
                            onClick={() => setReportType(item.type)}
                            className="glass-card"
                            style={{ flex: '1', minWidth: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.75rem', border: 'none', gap: '0.25rem', cursor: 'pointer' }}
                        >
                            {item.icon}
                            <span style={{ fontSize: '0.7rem', fontWeight: 600 }}>{item.label}</span>
                        </button>
                    ))}
                </div>
            )}

            {/* CHATBOT */}
            <AnimatePresence>
                {showChat && (
                    <motion.div
                        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                        style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: '420px', height: '100vh', background: 'white', zIndex: 2000, display: 'flex', flexDirection: 'column', boxShadow: '-5px 0 20px rgba(0,0,0,0.1)' }}
                    >
                        <div className="flex space-between" style={{ padding: '1rem', borderBottom: '1px solid #eee' }}>
                            <div className="flex" style={{ gap: '0.5rem' }}>
                                <MessageSquare size={20} color="var(--primary)" />
                                <span style={{ fontWeight: 600 }}>Assistant</span>
                            </div>
                            <button onClick={() => setShowChat(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: '#f9fafb', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {chatHistory.map((msg, i) => (
                                <div key={i} style={{ alignSelf: msg.type === 'user' ? 'flex-end' : 'flex-start', background: msg.type === 'user' ? 'var(--primary)' : 'white', color: msg.type === 'user' ? 'white' : '#333', padding: '0.75rem 1rem', borderRadius: '12px', maxWidth: '85%', fontSize: '0.85rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                    {msg.text}
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleChatSubmit} style={{ padding: '0.75rem', display: 'flex', gap: '0.5rem', borderTop: '1px solid #eee' }}>
                            <input value={chatQuery} onChange={e => setChatQuery(e.target.value)} placeholder="Ask anything..." style={{ flex: 1, padding: '0.6rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '0.85rem' }} />
                            <button type="submit" style={{ background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', padding: '0 1rem' }}><ArrowRight size={18} /></button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* CHAT TRIGGER */}
            <button
                onClick={() => setShowChat(!showChat)}
                style={{ position: 'fixed', bottom: '1.25rem', right: '1.25rem', width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #ec4899)', border: 'none', color: 'white', boxShadow: '0 4px 15px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, cursor: 'pointer' }}
            >
                {showChat ? <X size={24} /> : <MessageSquare size={24} />}
            </button>

            {/* MODALS */}
            <ParkingFeedbackModal isOpen={showParkingModal} onClose={() => setShowParkingModal(false)} onSubmit={handleDeliveryComplete} stopAddress={route?.stops?.[activeStopIndex]?.address} />
            <AnimatePresence>{reportType && <IncidentModal type={reportType} onClose={() => setReportType(null)} onSubmit={() => showAlert(`${reportType} reported!`, 'success')} />}</AnimatePresence>
            <RouteCompletionModal isOpen={showCompletionModal} onSubmit={handleFinalizeTrip} />
            <CustomAlert isOpen={alertState.isOpen} onClose={closeAlert} message={alertState.message} type={alertState.type} />
        </motion.div>
    );
};

export default DriverDashboard;
