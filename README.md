# 🔔 Web Push Notifications Demo

A complete implementation demonstrating Web Push notifications using a Next.js PWA frontend and Node.js backend. Test push notifications across different platforms including iOS, Android, and desktop browsers.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/notification-demo&env=NEXT_PUBLIC_BACKEND_URL)

## 🌟 Features

- **Cross-Platform Support**: Works on iOS Safari PWA, Android Chrome, and desktop browsers
- **Real-time Testing**: Live subscription display and cURL example generation
- **Simple Setup**: One-command VAPID key generation and environment configuration
- **Production Ready**: Proper error handling, CORS configuration, and security practices
- **Developer Friendly**: Built-in debugging tools and comprehensive documentation

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- ngrok account (free) for HTTPS tunneling
- Vercel account (free) for frontend deployment

### 1. Clone and Setup

```bash
git clone https://github.com/your-username/notification-demo.git
cd notification-demo
```

### 2. Backend Setup

```bash
cd backend
npm install

# Generate VAPID keys
node generate-vapid.js

# Create .env file with your keys
cp .env.example .env
# Edit .env and add the generated VAPID keys

# Start the server
npm run dev
```

### 3. Expose Backend with ngrok

```bash
# In a new terminal
ngrok http 3001
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

### 4. Frontend Setup and Deploy

```bash
cd frontend
npm install
npm run build

# Deploy to Vercel
vercel --prod

# Set environment variable in Vercel dashboard:
# NEXT_PUBLIC_BACKEND_URL = https://your-ngrok-url.ngrok.io
```

### 5. Test Across Platforms

- **Desktop**: Open Vercel URL in Chrome/Firefox → Enable notifications → Test
- **Android**: Open in Chrome → Add to Home Screen → Test
- **iOS**: Open in Safari → Add to Home Screen → Open from Home Screen → Test

## 📱 Platform Support

| Platform | Browser | PWA Required | Background Delivery | Notes |
|----------|---------|--------------|-------------------|-------|
| **iOS** | Safari | ✅ Required | Limited | Must add to Home Screen, iOS 16.4+ |
| **Android** | Chrome | ❌ Optional | ✅ Excellent | Best overall experience |
| **Windows** | Chrome/Edge | ❌ Optional | ✅ Good | Works in regular tabs |
| **macOS** | Chrome/Safari | ❌ Optional | ✅ Good | Native notification center |
| **Linux** | Chrome/Firefox | ❌ Optional | ✅ Good | Desktop notifications |

## 🔧 API Reference

### `GET /vapid`
Returns the VAPID public key for push subscription.

**Response:**
```json
{
  "publicKey": "BF6WI...TXXg"
}
```

### `POST /schedule`
Schedules a push notification with configurable delay.

**Request:**
```json
{
  "subscription": {
    "endpoint": "https://fcm.googleapis.com/...",
    "expirationTime": null,
    "keys": {
      "p256dh": "BASE64_KEY",
      "auth": "BASE64_KEY"
    }
  },
  "delaySeconds": 10,
  "title": "Notification Title",
  "body": "Notification body text",
  "clickUrl": "/"
}
```

**Response:**
```json
{
  "ok": true
}
```

### `GET /health`
Health check endpoint for monitoring.

## 🧪 Testing with cURL

The frontend automatically generates cURL commands. Copy the subscription JSON and test:

```bash
curl -X POST "https://your-ngrok-url.ngrok.io/schedule" \
  -H "Content-Type: application/json" \
  -d '{
    "subscription": { /* subscription object from frontend */ },
    "delaySeconds": 5,
    "title": "🔔 Test Notification",
    "body": "Sent from cURL",
    "clickUrl": "/"
  }'
```

## ⚙️ Environment Configuration

### Backend (.env)
```bash
# Required: Generate with `node generate-vapid.js`
VAPID_PUBLIC_KEY=your_vapid_public_key_here
VAPID_PRIVATE_KEY=your_vapid_private_key_here

# Optional
VAPID_SUBJECT=mailto:your-email@example.com
FRONTEND_ORIGIN=https://your-vercel-app.vercel.app
PORT=3001
```

### Frontend (.env.local)
```bash
# Required: Your ngrok HTTPS URL
NEXT_PUBLIC_BACKEND_URL=https://your-ngrok-url.ngrok.io
```

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend    │    │  Push Service   │
│  (Vercel PWA)   │    │  (Local +    │    │  (FCM/Mozilla)  │
│                 │    │   ngrok)     │    │                 │
│  ┌─────────────┐│    │              │    │                 │
│  │Service      ││────┼──────────────┼────┤                 │
│  │Worker       ││    │              │    │                 │
│  └─────────────┘│    │              │    │                 │
└─────────────────┘    └──────────────┘    └─────────────────┘
```

1. **Frontend** subscribes to push notifications using VAPID key from backend
2. **Backend** receives subscription and schedules notification with delay
3. **Push Service** delivers notification to user's device
4. **Service Worker** handles notification display and click events

## 🐛 Troubleshooting

### Common Issues

**ngrok URL Changes**
- Solution: Update `NEXT_PUBLIC_BACKEND_URL` in Vercel when ngrok restarts

**iOS Notifications Not Working**
- Ensure PWA is added to Home Screen (not browser bookmark)
- Open from Home Screen icon, not Safari tab
- Requires iOS 16.4 or later

**VAPID Key Errors**
- Generate new keys: `node generate-vapid.js`
- Ensure keys are properly set in `.env`
- Restart backend after updating keys

**Permission Denied**
- Clear browser notification settings for your domain
- Try in incognito/private browsing mode
- Check browser notification permissions in system settings

### Debug Mode

Enable verbose logging:

```bash
# Backend
DEBUG=* npm run dev

# Frontend (browser console)
# Check Application > Service Workers tab in DevTools
```

## 🔒 Security Considerations

- VAPID keys are kept server-side only
- CORS properly configured for production domains
- No sensitive data exposed in client-side code
- Environment variables used for all configuration
- Input validation on all API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built with:
- [Next.js](https://nextjs.org/) - React framework
- [Express](https://expressjs.com/) - Backend server
- [web-push](https://github.com/web-push-libs/web-push) - Push notification library
- [ngrok](https://ngrok.com/) - HTTPS tunneling
- [Vercel](https://vercel.com/) - Frontend deployment

---

**Need help?** Open an issue or check the [troubleshooting guide](#-troubleshooting) above.