/**
 * Ambient type shim for the "firebase/messaging" subpath import.
 *
 * The installed firebase package's subpath package.json points its
 * "typings" field at a file that is not shipped, and this project uses
 * classic ("node") module resolution which ignores the package "exports"
 * map. Without this shim the dynamic import in `hook/use-fcm-token.ts`
 * fails type-checking with TS7016. The runtime is unaffected — only the
 * types for the messaging surface used by the app are declared here.
 */
declare module "firebase/messaging" {
  import type { FirebaseApp } from "firebase/app";

  export interface Messaging {
    app: FirebaseApp;
  }

  export interface GetTokenOptions {
    vapidKey?: string;
    serviceWorkerRegistration?: ServiceWorkerRegistration;
  }

  export function getMessaging(app?: FirebaseApp): Messaging;
  export function isSupported(): Promise<boolean>;
  export function getToken(messaging: Messaging, options?: GetTokenOptions): Promise<string | null>;
}