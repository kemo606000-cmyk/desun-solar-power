import {
  initializeApp,
  applicationDefault,
  getApps,
  getApp,
} from "firebase-admin/app";

import { getMessaging } from "firebase-admin/messaging";

const firebaseApp = getApps().length
  ? getApp()
  : initializeApp({
      credential: applicationDefault(),
    });

export async function sendPushNotification(
  token: string,
  title: string,
  body: string,
  data: Record<string, string> = {},
) {
  const messageId = await getMessaging(firebaseApp).send({
    token,
    notification: {
      title,
      body,
    },
    data,
    android: {
      priority: "high",
    },
  });

  console.log("DESUN notification sent:", messageId);

  return messageId;
}