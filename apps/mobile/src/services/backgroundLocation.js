
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";

export const LOCATION_TASK_NAME = "livetrack-background-location";

// Background task must be defined at top-level
TaskManager.defineTask(
  LOCATION_TASK_NAME,
  async ({ data, error }) => {
    if (error) {
      console.log("Background location error:", error);
      return;
    }

    if (data) {
      const { locations } = data;

      locations.forEach((location) => {
        console.log("Background Location:", {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp
        });
      });
    }
  }
);

// Request permissions
export const requestBackgroundPermissions = async () => {
  const foreground =
    await Location.requestForegroundPermissionsAsync();

  if (foreground.status !== "granted") {
    throw new Error("Foreground location permission denied");
  }

  const background =
    await Location.requestBackgroundPermissionsAsync();

  if (background.status !== "granted") {
    throw new Error("Background location permission denied");
  }

  return true;
};

// Start background tracking
export const startBackgroundTracking = async () => {
  const permission = await requestBackgroundPermissions();

  if (!permission) return;

  const isRunning =
    await Location.hasStartedLocationUpdatesAsync(
      LOCATION_TASK_NAME
    );

  if (isRunning) {
    return true;
  }

  await Location.startLocationUpdatesAsync(
    LOCATION_TASK_NAME,
    {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 10000,
      distanceInterval: 10,

      foregroundService: {
        notificationTitle: "LiveTrack is active",
        notificationBody: "Your location is being shared with your approved friends.",
        notificationColor: "#16A34A"
      }
    }
  );

  return true;
};

// Stop background tracking
export const stopBackgroundTracking = async () => {
  const isRunning =
    await Location.hasStartedLocationUpdatesAsync(
      LOCATION_TASK_NAME
    );

  if (isRunning) {
    await Location.stopLocationUpdatesAsync(
      LOCATION_TASK_NAME
    );
  }

  return true;
};

// Check tracking status
export const getBackgroundTrackingStatus = async () => {
  return await Location.hasStartedLocationUpdatesAsync(
    LOCATION_TASK_NAME
  );
};
