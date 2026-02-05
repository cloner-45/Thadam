import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, OverlayView } from '@react-google-maps/api';
import { Users, User, MapPin, AlertTriangle, Coffee, RefreshCw, CheckCircle, X, Map as MapIcon, Navigation, ExternalLink, Lock } from 'lucide-react';
import axios from 'axios';
import CustomAlert from '../components/CustomAlert';

const mapDarkStyles = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c3f" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
    { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#d59563" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] },
    { featureType: "water", elementType: "labels.text.stroke", stylers: [{ color: "#17263c" }] },
];

const API_BASE = `http://${window.location.hostname}:5000`;

const ManagerDashboard = () => {
    const navigate = useNavigate();
    const [mapError, setMapError] = useState(null);
    const [drivers, setDrivers] = useState([]);
    const [profile, setProfile] = useState(null);
    const [pendingItems, setPendingItems] = useState([]);
    const [zones, setZones] = useState([]);
    const [assignmentLogs, setAssignmentLogs] = useState(null);
    const [showLogsModal, setShowLogsModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showDriverModal, setShowDriverModal] = useState(false);
    const [newDriver, setNewDriver] = useState({ name: '', email: '', password: '' });
    const [selectedDriverId, setSelectedDriverId] = useState(null);
    const [selectedMapDriver, setSelectedMapDriver] = useState(null);
    const [selectedZoneId, setSelectedZoneId] = useState('');
    const [mapCenter, setMapCenter] = useState({ lat: 10.9968, lng: 76.9655 });
    const [autoCenter, setAutoCenter] = useState(true);
    const [mapRef, setMapRef] = useState(null);
    const [alertConfig, setAlertConfig] = useState({ isOpen: false, message: '', type: 'info' });

    const showAlert = (message, type = 'info') => {
        setAlertConfig({ isOpen: true, message, type });
    };

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey && !apiKey.includes('YOUR_GOOGLE_MAPS') ? apiKey : "",
    });

    useEffect(() => {
        if (!apiKey || apiKey.includes('YOUR_GOOGLE_MAPS')) {
            setMapError("Waiting for Google Maps API Key.");
        }
        if (loadError) setMapError(`Maps failed: ${loadError.message}`);
    }, [apiKey, loadError]);

    const fetchData = async () => {
        try {
            const [driversRes, profileRes, itemsRes, zonesRes] = await Promise.all([
                axios.get(`${API_BASE}/api/manager/drivers`),
                axios.get(`${API_BASE}/api/manager/profile`),
                axios.get(`${API_BASE}/api/manager/pending-items`),
                axios.get(`${API_BASE}/api/manager/zones`)
            ]);

            setDrivers(driversRes.data || []);
            setProfile(profileRes.data || {});
            setPendingItems(itemsRes.data || []);
            setZones(zonesRes.data || []);

            if (!selectedZoneId && zonesRes.data?.length > 0) {
                setSelectedZoneId(zonesRes.data[0]._id);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleAutoAssign = async () => {
        try {
            const res = await axios.post(`${API_BASE}/api/manager/auto-assign`, { preview: true });
            setAssignmentLogs(res.data);
            setShowLogsModal(true);
            setShowLogsModal(true);
        } catch (err) { showAlert('Auto-assign failed: ' + (err.response?.data?.msg || err.message), 'error'); }
    };

    const handleConfirmAssign = async () => {
        try {
            await axios.post(`${API_BASE}/api/manager/auto-assign`, { preview: false });
            setShowLogsModal(false);
            showAlert('Routes assigned successfully', 'success');
            fetchData();
        } catch (err) {
            showAlert('Assignment failed: ' + (err.response?.data?.msg || err.message), 'error');
        }
    };

    const handleCreateDriver = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_BASE}/api/manager/driver`, newDriver);
            setShowDriverModal(false);
            setNewDriver({ name: '', email: '', password: '' });
            showAlert('Driver added successfully', 'success');
            fetchData();
        } catch (err) {
            showAlert(err.response?.data?.error || 'Error adding driver', 'error');
        }
    };

    const mapContainerStyle = { width: '100%', height: '100%', borderRadius: '16px' };

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            {/* Header */}
            <div className="flex space-between" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)' }}>
                        {profile?.city ? `${profile.city} Hub` : 'Dispatcher Hub'}
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Real-time Delivery Coordination</p>
                </div>
                <div className="flex" style={{ gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button className="btn-secondary" onClick={handleAutoAssign} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                        <RefreshCw size={16} style={{ marginRight: '6px' }} /> Auto-Assign
                    </button>
                    <button className="btn-primary" onClick={() => setShowDriverModal(true)} style={{ padding: '0.6rem 1rem', fontSize: '0.85rem' }}>
                        <Users size={16} /> Add Driver
                    </button>
                </div>
            </div>

            {/* Drivers Roster - Horizontal scroll on mobile */}
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>Fleet Status</h3>
                    <span className="badge badge-blue">{drivers.length} Drivers</span>
                </div>
                <div className="flex" style={{ gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                    {drivers.map(d => (
                        <div key={d._id} className="glass-card" style={{ minWidth: '240px', padding: '1rem', border: d._id === selectedDriverId ? '2px solid var(--primary)' : '1px solid #eee' }}>
                            <div className="flex space-between">
                                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{d.name}</span>
                                <span className="badge badge-green" style={{ fontSize: '0.6rem' }}>{d.status}</span>
                            </div>
                            <div style={{ marginTop: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div style={{ background: '#f8fafc', padding: '5px', borderRadius: '6px', textAlign: 'center' }}>
                                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#666' }}>Fairness</span>
                                    <span style={{ fontWeight: 800 }}>{d.metrics?.fairnessScore?.toFixed(0)}</span>
                                </div>
                                <div style={{ background: '#f8fafc', padding: '5px', borderRadius: '6px', textAlign: 'center' }}>
                                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#666' }}>Burden</span>
                                    <span style={{ fontWeight: 800, color: d.metrics?.burdenRatio > 1.2 ? 'red' : 'inherit' }}>{d.metrics?.burdenRatio?.toFixed(2)}</span>
                                </div>
                            </div>
                            <button className="btn-secondary" style={{ width: '100%', marginTop: '0.75rem', padding: '0.4rem', fontSize: '0.75rem' }} onClick={() => navigate(`/manager/driver/${d._id}`)}>View Profile</button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Map Content */}
            <div style={{ height: '400px', marginBottom: '2rem', borderRadius: '16px', overflow: 'hidden', border: '1px solid #eee' }}>
                {isLoaded ? (
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        center={mapCenter}
                        zoom={12}
                        options={{ styles: mapDarkStyles }}
                        onClick={() => setSelectedMapDriver(null)}
                    >
                        {drivers.map(d => d.location && (
                            <Marker
                                key={d._id}
                                position={d.location}
                                title={d.name}
                                icon={{
                                    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="30">🏍️</text></svg>')}`,
                                    scaledSize: new window.google.maps.Size(40, 40),
                                    anchor: new window.google.maps.Point(20, 20)
                                }}
                                onClick={() => setSelectedMapDriver(d)}
                            />
                        ))}

                        {selectedMapDriver && (
                            <InfoWindow
                                position={selectedMapDriver.location}
                                onCloseClick={() => setSelectedMapDriver(null)}
                            >
                                <div style={{ padding: '8px', minWidth: '150px' }}>
                                    <h4 style={{ margin: '0 0 5px 0', color: '#111' }}>{selectedMapDriver.name}</h4>
                                    <div style={{ display: 'flex', gap: '5px', marginBottom: '5px' }}>
                                        <span className={`badge ${selectedMapDriver.status === 'available' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: '0.65rem' }}>
                                            {selectedMapDriver.status}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#555' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>Fairness:</span>
                                            <strong>{selectedMapDriver.metrics?.fairnessScore?.toFixed(0)}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>Burden:</span>
                                            <strong>{selectedMapDriver.metrics?.burdenRatio?.toFixed(2)}</strong>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => navigate(`/manager/driver/${selectedMapDriver._id}`)}
                                        style={{
                                            marginTop: '8px',
                                            width: '100%',
                                            padding: '4px',
                                            background: '#4f46e5',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '0.75rem'
                                        }}
                                    >
                                        View Profile
                                    </button>
                                </div>
                            </InfoWindow>
                        )}
                    </GoogleMap>
                ) : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>Loading Map...</div>}
            </div>

            {/* Pending Items Section */}
            <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Pending Deliveries ({pendingItems.length})</h3>
                {pendingItems.length === 0 ? (
                    <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <CheckCircle size={48} style={{ marginBottom: '1rem', color: 'var(--accent-success)' }} />
                        <p>All packages have been delivered!</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                        {pendingItems.map(item => (
                            <div key={item._id} className="glass-card" style={{ padding: '1rem', borderLeft: '4px solid orange' }}>
                                <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: 700 }}>{item.name}</span>
                                    <span className="badge badge-orange">Pending</span>
                                </div>
                                <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '0.5rem' }}>
                                    <div style={{ marginBottom: '0.4rem', color: 'var(--text-muted)' }}>{item.address}</div>
                                    <div className="flex space-between" style={{ fontSize: '0.75rem', borderTop: '1px dashed #eee', paddingTop: '0.5rem' }}>
                                        <span>Lot #{item.lotId?._id.slice(-4) || 'N/A'}</span>
                                        <strong>{item.lotId?.zoneId?.name || 'Unknown Zone'}</strong>
                                    </div>
                                    {item.customerName && (
                                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: '#444' }}>
                                            To: <strong>{item.customerName}</strong>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modals */}
            <CustomAlert isOpen={alertConfig.isOpen} onClose={() => setAlertConfig({ ...alertConfig, isOpen: false })} message={alertConfig.message} type={alertConfig.type} />

            {/* Auto-Assign Preview Modal */}
            {showLogsModal && assignmentLogs && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                        <div className="flex space-between" style={{ padding: '1.5rem', borderBottom: '1px solid #eee' }}>
                            <div>
                                <h3 style={{ margin: 0 }}>Proposed Assignments</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>Fairness Engine v2.1</p>
                            </div>
                            <X onClick={() => setShowLogsModal(false)} style={{ cursor: 'pointer' }} />
                        </div>

                        <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
                            {assignmentLogs.assignments && assignmentLogs.assignments.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {assignmentLogs.assignments.map((assign, i) => (
                                        <div key={i} style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                            <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                                                <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{assign.driverName}</span>
                                                <span style={{ fontWeight: 600 }}>Lot #{assign.lotId.slice(-4)}</span>
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                                Logic: {assign.metricUsed}
                                            </div>
                                        </div>
                                    ))}

                                </div>
                            ) : (
                                <p style={{ textAlign: 'center', color: '#666' }}>No optimal assignments found. Drivers might be busy or unavailable.</p>
                            )}
                        </div>

                        <div style={{ padding: '1.5rem', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'center' }}>
                            <button
                                className="btn-primary"
                                onClick={handleConfirmAssign}
                                disabled={!assignmentLogs.assignments || assignmentLogs.assignments.length === 0}
                                style={{ width: '100%' }}
                            >
                                <CheckCircle size={16} style={{ marginRight: '8px' }} /> Confirm & Dispatch
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Driver Modal */}
            {showDriverModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '1rem' }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '1.5rem' }}>
                        <div className="flex space-between" style={{ marginBottom: '1.5rem' }}>
                            <h3>Add New Driver</h3>
                            <X onClick={() => setShowDriverModal(false)} style={{ cursor: 'pointer' }} />
                        </div>
                        <form onSubmit={handleCreateDriver} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Full Name</label>
                                <input
                                    placeholder="Driver Name"
                                    value={newDriver.name}
                                    onChange={e => setNewDriver({ ...newDriver, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Email Address</label>
                                <input
                                    type="email"
                                    placeholder="driver@example.com"
                                    value={newDriver.email}
                                    onChange={e => setNewDriver({ ...newDriver, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Temporary Password</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={newDriver.password}
                                    onChange={e => setNewDriver({ ...newDriver, password: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>
                                Create Driver Account
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManagerDashboard;
