# SVJ Manpower hiring tracker

Static front end (`index.html`) plus Vercel serverless functions (`api/`) and MongoDB.

## 1. MongoDB Atlas
- Create a cluster and a database user (username + password).
- Network Access: allow `0.0.0.0/0` (Vercel uses changing IPs).
- Copy the connection string (Drivers > Node.js).

## 2. Deploy on Vercel
1. Push this folder to a GitHub repo and import it in Vercel (Framework Preset: Other).
2. Add environment variables under Settings > Environment Variables:
   - `MONGODB_URI`  your Atlas connection string
   - `JWT_SECRET`   a long random string (for example `openssl rand -hex 32`)
   - `MONGODB_DB`   optional, default `svj_manpower`
   - `ALLOW_SIGNUP` optional, set to `false` to close registration
3. Deploy.

## 3. First use
- Open the site and choose "Create an account". The first account becomes the admin.
- Create accounts for your team, then set `ALLOW_SIGNUP=false` and redeploy so strangers cannot register.

## Notes
- All signed-in users share one plan, stored in the `plans` collection (`_id: "main"`). Accounts are in `users`.
- Passwords are hashed with bcrypt; sessions use an HttpOnly cookie valid for 7 days.
- Local test: `npm i -g vercel`, copy `.env.example` to `.env`, run `vercel dev`.
