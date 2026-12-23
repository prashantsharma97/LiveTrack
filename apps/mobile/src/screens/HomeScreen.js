
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator
} from "react-native";

import {
    requestLocationPermission,
    getCurrentLocation,
    watchLiveLocation
} from "../services/locationService";

import {
    startBackgroundTracking,
    stopBackgroundTracking,
    getBackgroundTrackingStatus
} from "../services/backgroundLocation";

const HomeScreen = () => {
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [tracking, setTracking] = useState(false);
    const [error, setError] = useState("");
    const [backgroundTracking, setBackgroundTracking] = useState(false);
    const [backgroundLoading, setBackgroundLoading] = useState(false);

    const getLocation = async () => {
        try {
            setLoading(true);
            setError("");

            const permission = await requestLocationPermission();

            if (!permission) {
                setError("Location permission denied");
                return;
            }

            const currentLocation = await getCurrentLocation();

            setLocation(currentLocation.coords);

        } catch (err) {
            setError("Unable to get location");
            console.log(err);
        } finally {
            setLoading(false);
        }
    };
    const handleStartBackgroundTracking = async () => {
        try {
            setBackgroundLoading(true);
            setError("");

            await startBackgroundTracking();

            setBackgroundTracking(true);

        } catch (err) {
            setError(err.message);
            console.log(err);
        } finally {
            setBackgroundLoading(false);
        }
    };

    const handleStopBackgroundTracking = async () => {
        try {
            setBackgroundLoading(true);

            await stopBackgroundTracking();

            setBackgroundTracking(false);

        } catch (err) {
            setError(err.message);
        } finally {
            setBackgroundLoading(false);
        }
    };

    useEffect(() => {
        let subscription;

        const startTracking = async () => {
            if (!tracking) return;

            const permission = await requestLocationPermission();

            if (!permission) {
                setTracking(false);
                setError("Location permission denied");
                return;
            }

            subscription = await watchLiveLocation((newLocation) => {
                setLocation(newLocation.coords);
            });
        };

        startTracking();

        return () => {
            if (subscription) {
                subscription.remove();
            }
        };
    }, [tracking]);

    return (
        <View style={styles.container}>

            <Text style={styles.title}>LiveTrack 📍</Text>

            <Text style={styles.subtitle}>
                Real-Time Location Tracker
            </Text>

            <View style={styles.card}>

                <Text style={styles.heading}>
                    Your Current Location
                </Text>

                {loading && (
                    <ActivityIndicator size="large" color="#16A34A" />
                )}

                {location ? (
                    <>
                        <Text style={styles.info}>
                            Latitude: {location.latitude.toFixed(6)}
                        </Text>

                        <Text style={styles.info}>
                            Longitude: {location.longitude.toFixed(6)}
                        </Text>

                        <Text style={styles.info}>
                            Accuracy: {location.accuracy?.toFixed(1)} meters
                        </Text>

                        <Text style={styles.success}>
                            GPS Location Detected ✓
                        </Text>
                    </>
                ) : (
                    <Text style={styles.info}>
                        Location not detected yet
                    </Text>
                )}

                {error ? (
                    <Text style={styles.error}>{error}</Text>
                ) : null}

            </View>

            <TouchableOpacity
                style={styles.button}
                onPress={getLocation}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    Get My Location
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.button,
                    { backgroundColor: tracking ? "#DC2626" : "#2563EB" }
                ]}
                onPress={() => setTracking(!tracking)}
            >
                <Text style={styles.buttonText}>
                    {tracking ? "Stop Live Tracking" : "Start Live Tracking"}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[
                    styles.button,
                    {
                        backgroundColor: backgroundTracking
                            ? "#DC2626"
                            : "#7C3AED"
                    }
                ]}
                onPress={
                    backgroundTracking
                        ? handleStopBackgroundTracking
                        : handleStartBackgroundTracking
                }
                disabled={backgroundLoading}
            >
                <Text style={styles.buttonText}>
                    {backgroundLoading
                        ? "Please wait..."
                        : backgroundTracking
                            ? "Stop Background Tracking"
                            : "Start Background Tracking"}
                </Text>
            </TouchableOpacity>

            <Text style={styles.footer}>
                Your location is private. Sharing is not enabled yet.
            </Text>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
        justifyContent: "center",
        padding: 20
    },

    title: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#16A34A",
        textAlign: "center"
    },

    subtitle: {
        textAlign: "center",
        color: "#64748B",
        marginBottom: 30
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 15,
        marginBottom: 20
    },

    heading: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 20
    },

    info: {
        fontSize: 15,
        marginBottom: 12,
        color: "#334155"
    },

    success: {
        color: "#16A34A",
        fontWeight: "bold",
        marginTop: 10
    },

    error: {
        color: "#DC2626",
        marginTop: 10
    },

    button: {
        backgroundColor: "#16A34A",
        padding: 16,
        borderRadius: 10,
        marginBottom: 12
    },

    buttonText: {
        color: "#FFFFFF",
        textAlign: "center",
        fontWeight: "bold",
        fontSize: 16
    },

    footer: {
        textAlign: "center",
        color: "#64748B",
        marginTop: 20,
        fontSize: 12
    }
});

export default HomeScreen;
