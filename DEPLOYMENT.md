# Deployment

This project is split cleanly for deployment:

- Frontend: Vercel, using the `client/` folder.
- Backend: Railway, using the repository root.

## 1. Deploy Backend To Railway

Create a Railway project from this GitHub repository and deploy the root app.

Use these settings if Railway asks:

- Root directory: `.`
- Build command: leave default
- Start command: `npm start`

Set these Railway service variables:

```env
PORT=3030
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=https://your-vercel-app.vercel.app
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Railway will also provide its own `PORT` at runtime. The app already reads `process.env.PORT`, so it is fine if Railway overrides `3030`.

After deploy, copy the Railway public domain. It should look similar to:

```txt
https://your-backend.up.railway.app
```

## 2. Deploy Frontend To Vercel

Create a Vercel project from the same GitHub repository.

Use these settings:

- Framework preset: Vite
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`

Set these Vercel environment variables:

```env
VITE_API_URL=https://your-backend.up.railway.app/api
VITE_SERVER_URL=https://your-backend.up.railway.app
```

Deploy the frontend, then copy the Vercel production URL.

## 3. Connect Both Sides

Go back to Railway and update:

```env
CLIENT_URL=https://your-vercel-app.vercel.app
```

Redeploy the Railway backend after changing variables.

## 4. Google OAuth

If Google login is enabled, add this callback URL in Google Cloud Console:

```txt
https://your-backend.up.railway.app/api/auth/google/callback
```

Also add your Vercel frontend domain to the allowed JavaScript origins.

## 5. Database

Use MongoDB Atlas for the production database. Do not use localhost in Railway.

The value should look like:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster-name.mongodb.net/zoom-meet
```
