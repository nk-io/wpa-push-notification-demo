'use client';

import { useState, useEffect } from 'react';

interface PushSubscription {
  endpoint: string;
  expirationTime: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export default function Home() {
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');
  const [swRegistered, setSwRegistered] = useState(false);
  const [backendUrl, setBackendUrl] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    const envBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
    setBackendUrl(envBackendUrl);
    if (!envBackendUrl) {
      setStatus('Please set NEXT_PUBLIC_BACKEND_URL environment variable or enter backend URL below');
    }

    if ('serviceWorker' in navigator && 'PushManager' in window) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
          setSwRegistered(true);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    }

    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
    if (!base64String || typeof base64String !== 'string') {
      throw new Error('Invalid base64 string provided');
    }

    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    try {
      const rawData = window.atob(base64);
      const outputArray = new Uint8Array(rawData.length);

      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      return outputArray;
    } catch (error) {
      throw new Error(`Failed to decode base64 string: ${error}`);
    }
  };

  const enablePush = async () => {
    try {
      if (!backendUrl) {
        setStatus('Please enter a backend URL first');
        return;
      }

      setStatus('Requesting permission...');
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);

      if (permission !== 'granted') {
        setStatus('Permission denied');
        return;
      }

      setStatus('Getting VAPID key...');
      const vapidResponse = await fetch(`${backendUrl}/vapid`);

      if (!vapidResponse.ok) {
        throw new Error(`Failed to get VAPID key: ${vapidResponse.status} ${vapidResponse.statusText}`);
      }

      const vapidData = await vapidResponse.json();
      const { publicKey } = vapidData;

      if (!publicKey) {
        throw new Error('No public key received from backend');
      }

      setStatus('Subscribing to push...');
      const registration = await navigator.serviceWorker.ready;
      const applicationServerKey = urlBase64ToUint8Array(publicKey);
      const pushSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as BufferSource
      });

      const subscriptionJson = pushSubscription.toJSON() as PushSubscription;
      setSubscription(subscriptionJson);
      setStatus('Push notifications enabled!');
    } catch (error) {
      console.error('Error enabling push:', error);
      setStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const scheduleNotification = async () => {
    if (!subscription) {
      setStatus('Please enable push notifications first');
      return;
    }

    try {
      setStatus('Scheduling notification...');
      const response = await fetch(`${backendUrl}/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription,
          delaySeconds: 10,
          title: '⏰ Event soon',
          body: 'This was scheduled 10s ago.',
          clickUrl: '/'
        })
      });

      if (response.ok) {
        setStatus('Notification scheduled! Check in ~10 seconds.');
      } else {
        const error = await response.json();
        setStatus(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error scheduling notification:', error);
      setStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🔔 Push Notification Demo
          </h1>
          <p className="text-lg text-gray-600">
            Test Web Push notifications with ngrok backend
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Setup</h2>

            <div className="space-y-4">
              {!process.env.NEXT_PUBLIC_BACKEND_URL && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Backend URL:
                  </label>
                  <input
                    type="text"
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://your-ngrok-url.ngrok.io"
                  />
                </div>
              )}

              {process.env.NEXT_PUBLIC_BACKEND_URL && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Backend URL (from environment):
                  </label>
                  <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-700 font-mono text-sm">
                    {backendUrl}
                  </div>
                </div>
              )}

              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-3 h-3 rounded-full ${swRegistered ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  <span className="text-sm">Service Worker {swRegistered ? 'Registered' : 'Not Registered'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-3 h-3 rounded-full ${
                    permissionStatus === 'granted' ? 'bg-green-500' :
                    permissionStatus === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></span>
                  <span className="text-sm">Permission: {permissionStatus}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-3 h-3 rounded-full ${subscription ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                  <span className="text-sm">Push Subscription {subscription ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <button
                onClick={enablePush}
                disabled={!swRegistered || permissionStatus === 'granted'}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Enable Push Notifications
              </button>

              <button
                onClick={scheduleNotification}
                disabled={!subscription}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Notify me in 10s
              </button>
            </div>

            {status && (
              <div className="mt-4 p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-700">{status}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Current Subscription</h2>
            {subscription ? (
              <textarea
                value={JSON.stringify(subscription, null, 2)}
                readOnly
                className="w-full h-64 p-3 border border-gray-300 rounded-md bg-gray-50 font-mono text-xs"
                placeholder="No subscription yet"
              />
            ) : (
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-md">
                <p className="text-gray-500">No subscription active</p>
              </div>
            )}

            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">cURL Example:</h3>
              <textarea
                value={subscription ? `curl -X POST "${backendUrl}/schedule" \\
  -H "Content-Type: application/json" \\
  -d '{
    "subscription": ${JSON.stringify(subscription)},
    "delaySeconds": 10,
    "title": "🔔 Hello from curl",
    "body": "Sent via your local backend.",
    "clickUrl": "/"
  }'` : 'Enable push notifications to see cURL example'}
                readOnly
                className="w-full h-32 p-3 border border-gray-300 rounded-md bg-gray-50 font-mono text-xs resize-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-yellow-800 mb-2">📱 iOS Testing Instructions</h3>
          <ol className="list-decimal list-inside text-sm text-yellow-700 space-y-1">
            <li>Deploy this frontend to Vercel</li>
            <li>Start your backend locally and expose with ngrok</li>
            <li>Update the backend URL above to your ngrok URL</li>
            <li>On iPhone/iPad: Open in Safari → Add to Home Screen</li>
            <li>Open from Home Screen icon (not Safari tab)</li>
            <li>Enable push notifications and test</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
