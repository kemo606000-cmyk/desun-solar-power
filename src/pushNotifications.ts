import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

let pushInitialized = false;

export async function initializePushNotifications(
  onToken: (token: string) => Promise<void>
) {
  if (Capacitor.getPlatform() !== "android") {
    return;
  }

if (pushInitialized) {
  await PushNotifications.register();
  return;
}
pushInitialized = true;

  let permission = await PushNotifications.checkPermissions();

  if (permission.receive === "prompt") {
    permission = await PushNotifications.requestPermissions();
  }

  if (permission.receive !== "granted") {
    console.warn("Notification permission denied");
    return;
  }

  await PushNotifications.addListener(
    "registration",
    async (token) => {
      try {
        await onToken(token.value);
        console.log("DESUN device registered");
      } catch (error) {
        console.error("Token registration failed", error);
      }
    }
  );

  await PushNotifications.addListener(
    "registrationError",
    (error) => {
      console.error("FCM registration error", error);
    }
  );

  await PushNotifications.addListener(
    "pushNotificationReceived",
    (notification) => {
      console.log("DESUN notification received");
    }
  );

  await PushNotifications.addListener(
    "pushNotificationActionPerformed",
    (action) => {
      console.log("DESUN notification opened");
    }
  );

  await PushNotifications.register();
}
const API_BASE = (
  import.meta.env.VITE_AI_API_URL ||
  "http://localhost:3001"
)
  .replace(/\/+$/, "")
  .replace(/\/api\/ai$/, "");

export async function registerDeviceToken(
  token: string,
  accessToken: string
) {
  const response = await fetch(
    `${API_BASE}/api/notifications/register-token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        token,
        platform: "android",
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Device registration failed");
  }

  localStorage.setItem("desun_fcm_token", token);
}

export async function unregisterDeviceToken(
  accessToken: string
) {
  const token = localStorage.getItem("desun_fcm_token");

  if (!token) return;

  const response = await fetch(
    `${API_BASE}/api/notifications/unregister-token`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ token }),
    }
  );

  if (!response.ok) {
    throw new Error("Device removal failed");
  }

  localStorage.removeItem("desun_fcm_token");
}