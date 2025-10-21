const express = require('express');
const cors = require('cors');
const webpush = require('web-push');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200
}));

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:test@example.com';

if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
  console.error('❌ VAPID keys not found in environment variables!');
  console.error('Please run: node generate-vapid.js');
  console.error('Then add the keys to your .env file');
  process.exit(1);
}

webpush.setVapidDetails(
  VAPID_SUBJECT,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

function validateSubscription(subscription) {
  if (!subscription || typeof subscription !== 'object') {
    return false;
  }

  if (!subscription.endpoint || typeof subscription.endpoint !== 'string') {
    return false;
  }

  if (!subscription.keys || typeof subscription.keys !== 'object') {
    return false;
  }

  if (!subscription.keys.p256dh || !subscription.keys.auth) {
    return false;
  }

  return true;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

app.get('/vapid', (req, res) => {
  res.json({
    publicKey: VAPID_PUBLIC_KEY
  });
});

app.post('/schedule', async (req, res) => {
  try {
    const { subscription, delaySeconds = 10, title = 'Notification', body = 'Hello from your app!', clickUrl = '/' } = req.body;

    if (!validateSubscription(subscription)) {
      return res.status(400).json({ error: 'Invalid subscription object' });
    }

    const clampedDelay = Math.max(1, Math.min(300, parseInt(delaySeconds) || 10));

    console.log(`Scheduling notification for ${clampedDelay} seconds...`);

    await sleep(clampedDelay * 1000);

    const payload = JSON.stringify({
      title,
      body,
      clickUrl
    });

    try {
      await webpush.sendNotification(subscription, payload);
      console.log('Push notification sent successfully');
      res.json({ ok: true });
    } catch (pushError) {
      console.error('Error sending push notification:', pushError);

      if (pushError.statusCode === 404 || pushError.statusCode === 410) {
        console.log('Subscription invalid/expired, but continuing...');
        res.json({ ok: true, warning: 'Subscription may be invalid' });
      } else {
        res.status(500).json({ error: 'Failed to send push notification', details: pushError.message });
      }
    }
  } catch (error) {
    console.error('Error in /schedule endpoint:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📧 VAPID Subject: ${VAPID_SUBJECT}`);
  console.log(`🔑 VAPID Public Key: ${VAPID_PUBLIC_KEY}`);
  console.log('');
  console.log('To expose via ngrok, run:');
  console.log(`ngrok http ${PORT}`);
  console.log('');
  console.log('Endpoints:');
  console.log(`GET  /vapid     - Get VAPID public key`);
  console.log(`POST /schedule  - Schedule push notification`);
  console.log(`GET  /health    - Health check`);
});