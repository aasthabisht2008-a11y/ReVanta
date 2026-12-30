# ReVanta frontend

Next.js + Tailwind, with a Mock.js backend. No server or database needed.

## Run

    npm install
    npm run dev        # http://localhost:3000

Production: `npm run build && npm start`. Needs Node 18.18 or newer.

## Demo accounts (also one-click buttons on the login page)

| Role   | Email              | Password    |
|--------|--------------------|-------------|
| User   | alex@example.com   | password123 |
| Seller | jamie@example.com  | password123 |
| Admin  | admin@revanta.demo | admin12345  |

## Demo sequence
1. Log in as Alex, open Scan, press "Analyze sample", confirm.
2. See the repair recommendation and map, press "Submit proof", upload any photo.
3. Log in as Admin, approve the claim under Review.
4. Log in as Alex: points, wallet and item history are updated.

Reset everything from Settings > Reset demo data.

## Pages
Public: `/`, `/login`, `/about`
User: `/dashboard`, `/scan`, `/recommendation`, `/listings`, `/listings/[id]`, `/listings/new`, `/submit-proof`, `/wallet`, `/settings`
Admin: `/admin/claims`, `/admin/services`, `/admin/moderation`

## Where things live
- `components/` Navbar, Hero, Card, Footer (plus Logo and shared form helpers in `ui.js`)
- `lib/mock/server.js` mock API and business rules
- `lib/mock/seed.js` demo data
- `lib/rules.js` recommendation rules
- `lib/api.js` the only network layer
- `app/globals.css` light and dark colors

## What is simulated (replace before real use)
- **AI scan**: the sample always returns the oak chair. Uploads are guessed from the file name only, and the user confirms or edits.
- **Auth**: plain-text passwords and a user id as token, stored in the browser. Demo only.
- **Data**: saved in this browser's localStorage, not shared between devices.
- **Duplicate rewards**: blocked per item record and action. Scanning the same physical item again creates a new record, so admins must catch that.
- **Directory**: places and addresses are invented samples in Portland, OR.
- Map tiles come from OpenStreetMap and need an internet connection.
- `mockjs` is unmaintained and `npm audit` flags it. Remove it when the real API is in place.
