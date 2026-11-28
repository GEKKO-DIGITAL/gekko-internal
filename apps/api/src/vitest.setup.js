// Set required env vars so imports don't throw during test initialization
process.env.NODE_ENV = 'test'
process.env.FIREBASE_PROJECT_ID  = 'gekko-test'
process.env.FIREBASE_PRIVATE_KEY = 'test-key'
process.env.FIREBASE_CLIENT_EMAIL = 'test@gekko-test.iam.gserviceaccount.com'
process.env.SUPERUSER_UID = 'test-superuser-uid'
process.env.PORT = '4001'
