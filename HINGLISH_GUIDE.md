# PrepPilot: Hinglish Guide (setup, run, test, deploy)

## 0. Project mein kya hai?
- `server/` = Backend (Node + Express + MongoDB). Data aur security yahan hai.
- `client/` = Frontend (React). Jo screen dikhti hai wo yahan hai.
- Dono ko **alag-alag terminal** mein chalana hai.

## 1. Software install
Node.js (LTS), VS Code, Postman (optional).
Check: `node -v` aur `npm -v`.

## 2. MongoDB Atlas (free database)
1. mongodb.com/cloud/atlas par account banao, **M0 Free** cluster banao.
2. **Database Access** > Add user (username + password, sirf letters/numbers).
3. **Network Access** > Add IP > **Allow access from anywhere**.
4. **Connect > Drivers** se link copy karo.

## 3. Backend chalana
```bash
cd server
npm install
```
`.env.example` ko copy karke `.env` naam do aur bharo:
```
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/preppilot?retryWrites=true&w=majority
JWT_SECRET=koi_lamba_random_text
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
TZ_OFFSET_MINUTES=330
```
Phir:
```bash
npm run dev
```
Dikhna chahiye: `Server running on port 5000` aur `MongoDB connected`.

## 4. Frontend chalana (naya terminal)
```bash
cd client
npm install
```
`client/.env.example` ko copy karke `.env` banao (isme `VITE_API_URL=http://localhost:5000/api` hai).
```bash
npm run dev
```
Browser mein kholo: http://localhost:5173

## 5. App ko test karne ka sahi order
1. **Register** karo, phir login ho jao.
2. **Subjects** mein ek subject banao (jaise DBMS), **Topics** button se 2-3 topics jodo, ek tick karo. Progress % badhega.
3. **Tasks** mein task banao (priority, due date, subject). Search, filter, sort try karo. Task ko Completed karo.
4. **Study Planner** mein aaj ke liye session schedule karo, phir tick (complete) dabao aur minutes daalo.
5. **Focus Mode** mein 1 minute ka timer chalao, **Finish** dabao. Session history mein dikhega.
6. **Revision** mein topic add karo. Kal ki date ke liye "Studied on" kal ki rakho to wo "Due today" mein dikhega. **Done** dabane par agli date apne aap set hogi.
7. **Dashboard** aur **Analytics** dekho. Saare numbers aur charts tumhare asli data se aate hain.
8. **Achievements** mein unlock hue badges dekho.
9. Dark theme ka button (moon/sun) dabao.
10. Page refresh karo. Data wapas dikhna chahiye (matlab database mein save hua).

## 6. Postman se API test (optional)
Pehle `POST http://localhost:5000/api/auth/login` se token lo.
Baaki requests mein **Authorization > Bearer Token** mein token lagao.
Saare endpoints ki list `README.md` mein hai.

Security test: dusra user banao aur uske token se pehle user ke subject ID ko `GET /api/subjects/<id>` karo. `404` aana chahiye.

## 7. Common errors
| Error | Solution |
|---|---|
| `Missing MONGO_URI or JWT_SECRET` | `.env` file `server/` ke andar banao |
| `bad auth` | Atlas username/password galat |
| `ECONNREFUSED` / timeout | Atlas Network Access mein IP allow karo |
| Frontend par "Network Error" | Backend chal raha hai? `client/.env` ka `VITE_API_URL` sahi hai? |
| CORS error | `server/.env` ka `CLIENT_URL` frontend ke URL se match karna chahiye |
| Port 5000 busy | `.env` mein `PORT=5001` karo aur `VITE_API_URL` bhi badlo |

## 8. Deployment (Render + Vercel)
1. Code GitHub par daalo (`.env` upload mat karna, `.gitignore` ise rokta hai).
2. **Render** (backend): New > Web Service. Root Directory `server`, Build `npm install`, Start `npm start`. Environment variables mein `.env` wali saari values daalo. `CLIENT_URL` baad mein Vercel ka URL rakhna.
3. **Vercel** (frontend): New Project. Root Directory `client`. Environment variable `VITE_API_URL=https://<tumhara-render-url>/api`.
4. Vercel ka URL copy karke Render mein `CLIENT_URL` mein daalo aur redeploy karo.
5. Free Render sleep ho jata hai, isliye pehli request mein ~30 second lag sakte hain.

## 9. Code samajhne ka tareeka (interview ke liye)
- Request ka flow: **React page > axios > Express route > validation > `protect` (token check) > controller > Mongoose model > MongoDB**.
- Har controller mein query `user: req.user._id` ke saath hoti hai, isliye koi dusre ka data nahi dekh sakta.
- Revision ka logic `server/controllers/revisionController.js` mein hai: `complete` karne par `stage` badhta hai aur agli date `revisionIntervals[stage]` din baad set hoti hai.
- Streak ka logic `server/utils/streak.js` mein hai.
- Achievements ka logic `server/utils/achievements.js` mein hai.
- Frontend ka global state `client/src/context/AuthContext.jsx` mein hai.

## 10. Purani files
Purani To-Do List files (`index.html`, `todolist.js`) is project mein use nahi hui, isliye hata di gayi hain.
`code.cpp` DSA practice ki file hai, usse alag folder mein rakho. Purana `_gitignore` ab `.gitignore` ban gaya hai.
