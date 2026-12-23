
import * as Location from "expo-location";

// Request GPS permission
export const requestLocationPermission = async () => {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  return status === "granted";
};

// Get current GPS location
export const getCurrentLocation = async () => {
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High
  });

  return location;
};

// Watch live GPS location
export const watchLiveLocation = async (callback) => {
  return await Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      timeInterval: 5000,
      distanceInterval: 5
    },
    (location) => {
      callback(location);
    }
  );
};
