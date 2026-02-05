import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Package, Route as RouteIcon, Grid, Plus, X, Trash2, ArrowLeft } from 'lucide-react';
import axios from 'axios';

const LogisticsManagement = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState('zones');
    const [zones, setZones] = useState([]);
    const [lots, setLots] = useState([]);
    const [items, setItems] = useState([]);
    const [routes, setRoutes] = useState([]);
    const [managers, setManagers] = useState([]);

    const [showZoneModal, setShowZoneModal] = useState(false);
    const [showLotModal, setShowLotModal] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);

    const [zoneForm, setZoneForm] = useState({ name: '', city: '', managerId: '' });
    const [showAllManagers, setShowAllManagers] = useState(false);
    const [lotForm, setLotForm] = useState({ zoneId: '', driverId: '', status: 'unassigned' });
    const [itemForm, setItemForm] = useState({
        lotId: '', name: '', address: '',
        coordinates: { lat: '', lng: '' },
        customerName: '', customerPhone: '', deliveryTime: ''
    });

    useEffect(() => { fetchData(); }, [activeTab]);
    useEffect(() => { loadManagers(); }, []);

    const loadManagers = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const mgrs = await axios.get('http://localhost:5000/api/admin/managers', config);
            setManagers(mgrs.data);
        } catch (err) { console.error('Error loading managers:', err); }
    };

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            if (activeTab === 'zones') {
                const [res, mgrs] = await Promise.all([
                    axios.get('http://localhost:5000/api/logistics/zones', config),
                    axios.get('http://localhost:5000/api/admin/managers', config)
                ]);
                setZones(res.data);
                setManagers(mgrs.data);
            } else if (activeTab === 'lots') {
                const [res, zonesRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/logistics/lots', config),
                    axios.get('http://localhost:5000/api/logistics/zones', config)
                ]);
                setLots(res.data);
                setZones(zonesRes.data);
            } else if (activeTab === 'items') {
                const [res, lotsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/logistics/items', config),
                    axios.get('http://localhost:5000/api/logistics/lots', config)
                ]);
                setItems(res.data);
                setLots(lotsRes.data);
            } else if (activeTab === 'routes') {
                const res = await axios.get('http://localhost:5000/api/logistics/routes', config);
                setRoutes(res.data);
            }
        } catch (err) { console.error(err); }
    };

    const handleCreateZone = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/logistics/zone', zoneForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowZoneModal(false);
            setZoneForm({ name: '', city: '', managerId: '' });
            fetchData();
        } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
    };

    const handleCreateLot = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/logistics/lot', lotForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowLotModal(false);
            setLotForm({ zoneId: '', driverId: '', status: 'unassigned' });
            fetchData();
        } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
    };

    const handleCreateItem = async (e) => {
        e.preventDefault();
        if (!itemForm.lotId) {
            alert('Please select a Lot first. Items must belong to a Lot.');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/logistics/item', itemForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowItemModal(false);
            setItemForm({ lotId: '', name: '', address: '', coordinates: { lat: '', lng: '' }, customerName: '', customerPhone: '', deliveryTime: '' });
            fetchData();
        } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
    };

    const handleDelete = async (type, id) => {
        if (!confirm(`Delete this ${type}?`)) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/logistics/${type}/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) { alert('Error: ' + (err.response?.data?.error || err.message)); }
    };

    const tabs = [
        { id: 'zones', label: 'Zones', icon: MapPin },
        { id: 'lots', label: 'Lots', icon: Grid },
        { id: 'items', label: 'Items', icon: Package },
        { id: 'routes', label: 'Routes', icon: RouteIcon }
    ];

    const renderMobileCard = (item, type) => {
        if (type === 'zone') {
            return (
                <div key={item._id} className="glass-card" style={{ marginBottom: '0.75rem', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{item.name}</h4>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{item.city}</p>
                        </div>
                        <button onClick={() => handleDelete('zone', item._id)} style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', padding: '8px' }}>
                            <Trash2 size={16} />
                        </button>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>Manager: {item.managerId?.name || 'Unassigned'}</p>
                </div>
            );
        }
        if (type === 'lot') {
            return (
                <div key={item._id} className="glass-card" style={{ marginBottom: '0.75rem', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{item.zoneId?.name || 'N/A'}</h4>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{item.driverId?.name || 'Unassigned'}</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span className={`badge ${item.status === 'completed' ? 'badge-green' : item.status === 'in-progress' ? 'badge-blue' : 'badge-orange'}`} style={{ fontSize: '0.6rem' }}>
                                {item.status}
                            </span>
                            <button onClick={() => handleDelete('lot', item._id)} style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', padding: '8px' }}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        if (type === 'item') {
            return (
                <div key={item._id} className="glass-card" style={{ marginBottom: '0.75rem', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{item.name}</h4>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, wordBreak: 'break-word' }}>{item.address}</p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                            <span className={`badge ${item.status === 'completed' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: '0.6rem' }}>
                                {item.status}
                            </span>
                            <button onClick={() => handleDelete('item', item._id)} style={{ background: 'none', border: 'none', color: 'var(--accent-danger)', cursor: 'pointer', padding: '8px' }}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        if (type === 'route') {
            return (
                <div key={item._id} className="glass-card" style={{ marginBottom: '0.75rem', padding: 'clamp(0.75rem, 2vw, 1rem)' }}>
                    <div className="flex space-between" style={{ marginBottom: '0.5rem' }}>
                        <div>
                            <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{item.driverId?.name || 'N/A'}</h4>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{item.stops?.length || 0} stops • {item.distance} km</p>
                        </div>
                        <span className={`badge ${item.status === 'completed' ? 'badge-green' : 'badge-blue'}`} style={{ fontSize: '0.6rem' }}>
                            {item.status}
                        </span>
                    </div>
                </div>
            );
        }
    };

    return (
        <div className="container" style={{ paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {onBack && (
                        <button onClick={onBack} className="btn-secondary flex" style={{ gap: '0.4rem', padding: '8px 12px' }}>
                            <ArrowLeft size={16} /> Back
                        </button>
                    )}
                    <div>
                        <h1 style={{ margin: 0, fontSize: 'clamp(1.25rem, 5vw, 1.5rem)' }}>Logistics</h1>
                        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.8rem' }}>Zones, Lots, Items & Routes</p>
                    </div>
                </div>
            </div>

            {/* Tab Navigation - Horizontal Scroll */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '1.5rem',
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                paddingBottom: '0.5rem'
            }}>
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className="flex"
                            style={{
                                gap: '0.4rem',
                                padding: 'clamp(0.6rem, 2vw, 0.75rem) clamp(0.75rem, 2vw, 1rem)',
                                background: activeTab === tab.id ? 'var(--primary)' : 'rgba(0,0,0,0.03)',
                                border: 'none',
                                borderRadius: '10px',
                                color: activeTab === tab.id ? 'white' : 'var(--text-muted)',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                minHeight: '44px',
                                fontSize: '0.85rem'
                            }}
                        >
                            <Icon size={16} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            {activeTab === 'zones' && (
                <div>
                    <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Zones</h3>
                        <button className="btn-primary flex" style={{ gap: '0.4rem' }} onClick={() => setShowZoneModal(true)}>
                            <Plus size={16} /> Add
                        </button>
                    </div>
                    {zones.length > 0 ? zones.map(zone => renderMobileCard(zone, 'zone')) : (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No zones found.</p>
                    )}
                </div>
            )}

            {activeTab === 'lots' && (
                <div>
                    <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Lots</h3>
                        <button className="btn-primary flex" style={{ gap: '0.4rem' }} onClick={() => setShowLotModal(true)}>
                            <Plus size={16} /> Add
                        </button>
                    </div>
                    {lots.length > 0 ? lots.map(lot => renderMobileCard(lot, 'lot')) : (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No lots found.</p>
                    )}
                </div>
            )}

            {activeTab === 'items' && (
                <div>
                    <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Items</h3>
                        <button className="btn-primary flex" style={{ gap: '0.4rem' }} onClick={() => setShowItemModal(true)}>
                            <Plus size={16} /> Add
                        </button>
                    </div>
                    {items.length > 0 ? items.map(item => renderMobileCard(item, 'item')) : (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No items found.</p>
                    )}
                </div>
            )}

            {activeTab === 'routes' && (
                <div>
                    <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem' }}>Routes</h3>
                    {routes.length > 0 ? routes.map(route => renderMobileCard(route, 'route')) : (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No routes found.</p>
                    )}
                </div>
            )}

            {/* Zone Modal */}
            {showZoneModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem', backdropFilter: 'blur(8px)' }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '380px', maxHeight: 'calc(100vh - 2rem)', overflowY: 'auto' }}>
                        <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0 }}>Create Zone</h3>
                            <button onClick={() => setShowZoneModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', minWidth: '44px', minHeight: '44px' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateZone}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Zone Name</label>
                            <input type="text" placeholder="e.g., Anna Nagar" required value={zoneForm.name} onChange={e => setZoneForm({ ...zoneForm, name: e.target.value })} />

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>City</label>
                            <input type="text" placeholder="e.g., Chennai" required value={zoneForm.city} onChange={e => setZoneForm({ ...zoneForm, city: e.target.value })} />

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Manager</label>
                            <select value={zoneForm.managerId} onChange={e => setZoneForm({ ...zoneForm, managerId: e.target.value })} style={{ width: '100%', marginBottom: '1rem' }}>
                                <option value="">None</option>
                                {managers.filter(m => showAllManagers || !zoneForm.city || m.city?.toLowerCase() === zoneForm.city.toLowerCase()).map(m => (
                                    <option key={m._id} value={m._id}>{m.name} {m.city ? `(${m.city})` : ''}</option>
                                ))}
                            </select>

                            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Create Zone</button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Lot Modal */}
            {showLotModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem', backdropFilter: 'blur(8px)' }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '380px', maxHeight: 'calc(100vh - 2rem)', overflowY: 'auto' }}>
                        <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0 }}>Create Lot</h3>
                            <button onClick={() => setShowLotModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', minWidth: '44px', minHeight: '44px' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateLot}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Zone</label>
                            <select required value={lotForm.zoneId} onChange={e => setLotForm({ ...lotForm, zoneId: e.target.value })} style={{ width: '100%', marginBottom: '1rem' }}>
                                <option value="">Select Zone</option>
                                {zones.map(z => (<option key={z._id} value={z._id}>{z.name} ({z.city})</option>))}
                            </select>

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Status</label>
                            <select value={lotForm.status} onChange={e => setLotForm({ ...lotForm, status: e.target.value })} style={{ width: '100%', marginBottom: '1rem' }}>
                                <option value="unassigned">Unassigned</option>
                                <option value="assigned">Assigned</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>

                            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Create Lot</button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Item Modal */}
            {showItemModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem', backdropFilter: 'blur(8px)' }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '400px', maxHeight: 'calc(100vh - 2rem)', overflowY: 'auto' }}>
                        <div className="flex space-between" style={{ marginBottom: '1rem' }}>
                            <h3 style={{ margin: 0 }}>Create Item</h3>
                            <button onClick={() => setShowItemModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', minWidth: '44px', minHeight: '44px' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateItem}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Lot (Required)</label>
                            <select required value={itemForm.lotId} onChange={e => setItemForm({ ...itemForm, lotId: e.target.value })} style={{ width: '100%', marginBottom: '0.75rem' }}>
                                <option value="" disabled>Select a Lot</option>
                                {lots.map(l => (
                                    <option key={l._id} value={l._id}>
                                        {l.zoneId?.name || 'Unknown Zone'} - {l.driverId?.name || 'Unassigned'} ({l.stopsCount} stops)
                                    </option>
                                ))}
                            </select>

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Product Name</label>
                            <input type="text" placeholder="e.g., Laptop" required value={itemForm.name} onChange={e => setItemForm({ ...itemForm, name: e.target.value })} />

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Address</label>
                            <input type="text" placeholder="e.g., 123 Main St" required value={itemForm.address} onChange={e => setItemForm({ ...itemForm, address: e.target.value })} />

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Customer</label>
                            <input type="text" placeholder="Name" value={itemForm.customerName} onChange={e => setItemForm({ ...itemForm, customerName: e.target.value })} />

                            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Phone</label>
                            <input type="tel" placeholder="+91..." value={itemForm.customerPhone} onChange={e => setItemForm({ ...itemForm, customerPhone: e.target.value })} />

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Lat</label>
                                    <input type="number" step="any" placeholder="13.08" value={itemForm.coordinates.lat} onChange={e => setItemForm({ ...itemForm, coordinates: { ...itemForm.coordinates, lat: e.target.value } })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Lng</label>
                                    <input type="number" step="any" placeholder="80.27" value={itemForm.coordinates.lng} onChange={e => setItemForm({ ...itemForm, coordinates: { ...itemForm.coordinates, lng: e.target.value } })} />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Create Item</button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default LogisticsManagement;
