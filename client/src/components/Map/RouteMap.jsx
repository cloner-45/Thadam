import React from 'react';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer, TrafficLayer, Circle, OverlayView } from '@react-google-maps/api';
import config from '../../config';
import { motion } from 'framer-motion';

const containerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '16px'
};

const defaultCenter = {
    lat: 13.0827,
    lng: 80.2707
};

const RouteMap = ({ currentLoc, stops, activeStopIndex, onOptimized }) => {
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: config.VITE_MAPS_JAVASCRIPT_API || ''
    });

    const [map, setMap] = React.useState(null);
    const [directions, setDirections] = React.useState(null);

    const onLoad = React.useCallback(function callback(map) {
        setMap(map);
    }, []);

    const onUnmount = React.useCallback(function callback(map) {
        setMap(null);
    }, []);

    // Next stop
    const nextStop = stops && stops[activeStopIndex] ? stops[activeStopIndex].coordinates : null;

    // Calculate Route
    // Calculate Route
    React.useEffect(() => {
        if (!isLoaded || !currentLoc || !stops || !window.google) return;

        // Filter: Get only pending stops
        const pendingStops = stops.filter((s, i) => s.status !== 'completed' && i >= activeStopIndex);

        console.log("🔍 [RouteMap] Debug:", {
            currentLoc,
            totalStops: stops.length,
            pendingCount: pendingStops.length,
            activeStopIndex
        });

        if (pendingStops.length === 0) {
            console.warn("⚠️ [RouteMap] No pending stops to route to.");
            return;
        }

        const directionsService = new window.google.maps.DirectionsService();

        // 1. Destination is the LAST pending stop
        const destination = pendingStops[pendingStops.length - 1].coordinates;

        // 2. Waypoints are everything in between (excluding start and end)
        const waypoints = pendingStops.slice(0, pendingStops.length - 1).map(stop => ({
            location: stop.coordinates,
            stopover: true
        }));

        console.log("🛣️ [RouteMap] Requesting Route:", {
            origin: currentLoc,
            destination,
            waypointsCount: waypoints.length
        });

        directionsService.route(
            {
                origin: currentLoc,
                destination: destination,
                waypoints: waypoints,
                optimizeWaypoints: true,
                travelMode: window.google.maps.TravelMode.DRIVING
            },
            (result, status) => {
                if (status === window.google.maps.DirectionsStatus.OK) {
                    console.log("✅ [RouteMap] Directions Found!", result);
                    setDirections(result);
                    setRouteError(null);
                } else {
                    console.error(`❌ [RouteMap] Directions failed: ${status}`);
                    // Only block UI if it's a critical failure? 
                    // Actually, let's NOT block the map, just show a toaster or log.
                    // setRouteError(status); 
                }
            }
        );
    }, [isLoaded, currentLoc, stops, activeStopIndex]);

    const [routeError, setRouteError] = React.useState(null);

    // Auto-Focus on Driver Location (Moved down)
    // Driver-Centric Map Focus
    React.useEffect(() => {
        if (map && currentLoc) {
            map.panTo(currentLoc);
            // If directions exist, we might want a slightly wider view, 
            // but the user explicitly asked to focus the driver.
            if (!directions) {
                map.setZoom(15);
            } else {
                // Focus but keep a decent view of the road ahead
                map.setZoom(16);
            }
        }
    }, [map, currentLoc, directions]);

    // Error UI Overlay
    if (routeError) {
        return (
            <div style={{
                width: '100%', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#fee2e2', color: '#dc2626', flexDirection: 'column', gap: '0.5rem', padding: '1rem', textAlign: 'center', borderRadius: '16px'
            }}>
                <strong>Route Error</strong>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{routeError}</span>
                <span style={{ fontSize: '0.7rem' }}>Use Console to see full error.</span>
            </div>
        )
    }




    if (loadError) {
        return (
            <div style={{
                width: '100%', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--glass)', color: 'var(--accent-red)', flexDirection: 'column', gap: '1rem', padding: '1rem', textAlign: 'center'
            }}>
                <p>Map Error</p>
                <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>{loadError.message}</p>
            </div>
        )
    }

    if (!isLoaded) {
        return (
            <div style={{
                width: '100%', height: '100%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--glass)', color: 'var(--text-muted)'
            }}>
                Loading Map...
            </div>
        )
    }

    // Next stop (Moved up)
    // const nextStop = ... (Already moved)

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={currentLoc || defaultCenter}
            zoom={15}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
                disableDefaultUI: true,
                styles: [
                    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                ]
            }}
        >
            {/* Current Driver Location Overlay */}
            {currentLoc && (
                <OverlayView
                    position={currentLoc}
                    mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                >
                    <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        style={{
                            width: '40px', height: '40px', borderRadius: '50%',
                            background: '#4285F4',
                            border: '3px solid white',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 0 15px rgba(66, 133, 244, 0.5)',
                            transform: 'translate(-50%, -50%)',
                            fontSize: '22px'
                        }}
                    >
                        🏍️
                    </motion.div>
                </OverlayView>
            )}

            {/* Next Stop */}
            {nextStop && <Marker position={nextStop} label={`${activeStopIndex + 1}`} />}

            {/* Route Line */}
            {directions && (
                <DirectionsRenderer
                    directions={directions}
                    options={{
                        polylineOptions: {
                            strokeColor: "#4285F4",
                            strokeWeight: 5,
                            strokeOpacity: 0.8
                        },
                        suppressMarkers: true, // We use custom markers
                        preserveViewport: true // Don't re-bound the map, let us control it
                    }}
                />
            )}

            {/* Traffic Layer */}
            <TrafficLayer />
        </GoogleMap>
    );
};

export default React.memo(RouteMap);
