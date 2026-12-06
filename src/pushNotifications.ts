import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { apiUrl } from "./apiConfig";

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

  if (permission.receive === "prompt" || permission.receive === "prompt-with-rationale") {
    permission = await PushNotifications.requestPermissions();
  }

  if (permission.receive !== "granted") {
    pushInitialized = false;
    return;
  }

  await PushNotifications.addListener(
    "registration",
    async (token) => {
      try {
        await onToken(token.value);
      } catch (error) {
        console.error("Token registration failed");
      }
    }
  );

  await PushNotifications.addListener(
    "registrationError",
    () => {
      console.error("FCM registration error");
    }
  );

  await PushNotifications.addListener(
    "pushNotificationReceived",
    () => {
      window.dispatchEvent(new Event("desun:alerts-updated"));
    }
  );

  await PushNotifications.addListener(
    "pushNotificationActionPerformed",
    (action) => {
      window.dispatchEvent(new CustomEvent("desun:alerts-open", { detail: action.notification.data?.inverterId }));
    }
  );

  await PushNotifications.register();
}
export async function registerDeviceToken(
  token: string,
  accessToken: string
) {
  const response = await fetch(
    apiUrl("/api/notifications/register-token"),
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
    apiUrl("/api/notifications/unregister-token"),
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