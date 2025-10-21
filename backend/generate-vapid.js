const webpush = require('web-push');

console.log('Generating VAPID key pair...\n');

const vapidKeys = webpush.generateVAPIDKeys();

console.log('VAPID_PUBLIC_KEY=' + vapidKeys.publicKey);
console.log('VAPID_PRIVATE_KEY=' + vapidKeys.privateKey);
console.log('\nAdd these to your .env file');
console.log('Make sure to also set VAPID_SUBJECT to your email or website URL');