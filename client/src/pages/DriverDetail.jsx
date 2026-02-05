import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Activity, Box, Clock, Shield, CheckCircle, Navigation } from 'lucide-react';
import axios from 'axios';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const API_BASE = `http://${window.location.hostname}:5000`;

const DriverDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey && !apiKey.includes('YOUR_GOOGLE_MAPS') ? apiKey : "",
    });

    useEffect(() => {
        const fetchDriverData = async () => {
            try {
                const res = await axios.get(`${API_BASE}/api/manager/driver/${id}`);
                setData(res.data);
            } catch (err) {
                console.error("Error fetching driver details", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDriverData();
        const interval = setInterval(fetchDriverData, 3000);
        return () => clearInterval(interval);
    }, [id]);

    if (loading) return <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>Loading...</div>;
    if (!data) return <div className="container" style={{ textAlign: 'center', paddingTop: '4rem' }}>Driver Not Found</div>;

    const { driver, lots } = data;

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            <button
                onClick={() => navigate('/manager')}
                style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '1.25rem',
                    fontWeight: 600,
                    padding: '8px 0',
                    minHeight: '44px'
                }}
            >
                <ArrowLeft size={18} /> Back
            </button>

            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div style={{ minWidth: 0 }}>
                        <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 5vw, 1.5rem)' }}>{driver.name}</h1>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.25rem 0 0 0', wordBreak: 'break-all' }}>{driver.email}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className={`badge ${driver.status === 'available' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: '0.6rem' }}>
                            {driver.status?.toUpperCase()}
                        </span>
                        <span className={`badge ${driver.dutyStatus === 'on-duty' ? 'badge-green' : 'badge-red'}`} style={{ fontSize: '0.6rem' }}>
                            {driver.dutyStatus?.toUpperCase()}
                        </span>
                    </div>
                </div>
            </div>

            {/* Fairness Card */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <Shield size={20} style={{ color: 'var(--primary)' }} />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Fairness Dossier</h3>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Burden Ratio</p>
                    <h1 style={{
                        fontSize: 'clamp(2.5rem, 10vw, 3.5rem)',
                        margin: 0,
                        color: driver.metrics?.burdenRatio > 1.2 ? 'var(--accent-danger)' :
                            (driver.metrics?.burdenRatio > 0 && driver.metrics?.burdenRatio < 0.8) ? 'var(--accent-warning)' : 'var(--accent-success)'
                    }}>
                        {(driver.metrics?.burdenRatio ?? 0).toFixed(2)}
                    </h1>
                    <p style={{
                        color: driver.metrics?.burdenRatio > 1.2 ? 'var(--accent-danger)' : 'var(--accent-success)',
                        fontSize: '0.75rem',
                        fontWeight: 600
                    }}>
                        {driver.metrics?.burdenRatio > 1.2 ? '⚠ HIGH BURDEN' : '✓ OPTIMAL'}
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>Fairness Score</p>
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>{(driver.metrics?.fairnessScore || 0).toFixed(0)}</span>
                    </div>
                    <div style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: 0 }}>Total Effort</p>
                        <span style={{ fontWeight: 700, fontSize: '1rem' }}>{driver.historicalTotalEffort || 0}</span>
                    </div>
                </div>
            </div>

            {/* Location */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex space-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div className="flex" style={{ gap: '0.5rem' }}>
                        <MapPin size={20} style={{ color: 'var(--primary)' }} />
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Location</h3>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {driver.locationUpdatedAt ? `Updated: ${new Date(driver.locationUpdatedAt).toLocaleTimeString()}` : 'No data'}
                    </span>
                </div>

                {isLoaded && driver.location?.lat ? (
                    <GoogleMap
                        mapContainerStyle={{ width: '100%', height: 'clamp(200px, 40vw, 280px)', borderRadius: '12px' }}
                        center={{ lat: driver.location.lat, lng: driver.location.lng }}
                        zoom={15}
                        options={{
                            disableDefaultUI: true,
                            styles: [
                                { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                                { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
                                { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
                            ]
                        }}
                    >
                        <Marker position={{ lat: driver.location.lat, lng: driver.location.lng }} />
                    </GoogleMap>
                ) : (
                    <div style={{ height: 'clamp(150px, 30vw, 200px)', background: 'rgba(0,0,0,0.03)', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px dashed var(--border-color)' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>GPS Pending...</p>
                    </div>
                )}

                <div style={{ marginTop: '1rem', background: 'rgba(0,0,0,0.02)', padding: '0.75rem', borderRadius: '10px' }}>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Coordinates:</p>
                    <code style={{ color: 'var(--primary)', fontSize: '0.9rem' }}>
                        {driver.location?.lat ? `${driver.location.lat.toFixed(6)}, ${driver.location.lng.toFixed(6)}` : 'Waiting...'}
                    </code>
                </div>
            </div>

            {/* Tasks */}
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                <div className="flex" style={{ gap: '0.5rem', marginBottom: '1rem' }}>
                    <CheckCircle size={20} style={{ color: 'var(--accent-success)' }} />
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Assigned Tasks</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {lots.length > 0 ? lots.map(lot => (
                        <div key={lot._id} style={{ padding: 'clamp(0.75rem, 2vw, 1rem)', background: 'rgba(0,0,0,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                            <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                                <div>
                                    <p style={{ fontWeight: 600, margin: 0, fontSize: '0.9rem' }}>Lot #{lot._id.slice(-6)}</p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>{lot.zoneId?.city} - {lot.zoneId?.name}</p>
                                </div>
                                <span className={`badge ${lot.status === 'completed' ? 'badge-green' : 'badge-orange'}`} style={{ fontSize: '0.55rem' }}>
                                    {lot.status?.toUpperCase()}
                                </span>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                <div className="flex" style={{ gap: '4px' }}>
                                    <Box size={12} /> {lot.stopsCount} Stops
                                </div>
                                <div className="flex" style={{ gap: '4px' }}>
                                    <Activity size={12} /> {lot.estimatedEffort} Effort
                                </div>
                            </div>
                        </div>
                    )) : (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>No tasks assigned.</p>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="glass-card" style={{ background: 'rgba(79, 70, 229, 0.05)' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <button className="btn-primary flex" style={{ width: '100%', gap: '8px', justifyContent: 'center' }}>
                        <Navigation size={16} /> Send Route Update
                    </button>
                    <button className="btn-secondary flex" style={{ width: '100%', gap: '8px', justifyContent: 'center' }}>
                        <Clock size={16} /> Schedule Break
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DriverDetail;
