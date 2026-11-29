export interface UserLocation {
  latitude: number;
  longitude: number;
}

/**
 * Capture the user's current location from the browser/phone.
 * Returns a promise that resolves with { latitude, longitude }.
 * Rejects with a friendly error message on failure/denial.
 */
export const captureUserLocation = (): Promise<UserLocation> =>
  new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (err) => {
        let message = "Location request timed out. Please try again.";
        if (err.code === err.PERMISSION_DENIED) {
          message = "Location permission denied. Please enable it in your browser settings.";
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          message = "Your location is currently unavailable.";
        }
        reject(new Error(message));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
