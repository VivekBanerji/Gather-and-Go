# Gather&Go (MERN)

Needs Node 20.19+ (or 22.12+) and MongoDB (local or Atlas).

## Run

    cd server
    npm install
    cp .env.example .env    # fill in the values
    npm run seed            # creates the admin and starter places
    npm run dev

    cd client               # second terminal
    npm install
    cp .env.example .env
    npm run dev

Site: http://localhost:5173  Admin: http://localhost:5173/admin

Use the admin **About page** tab to upload or replace the photo shown on the About page. This uses the Cloudflare R2 settings below.

## Homepage destination hero

- The homepage hero uses a six-second Framer Motion crossfade and Ken Burns effect. Drag left or right to navigate without pausing autoplay on hover.
- Admins can add, edit, order, and publish slides from **Admin studio → Homepage slides**. Select a published destination, trip, or stay to prefill the slide. Only published slides appear on the homepage; default destinations appear until at least one slide is published.

## Cloudflare R2

1. Create a bucket and an API token with Object Read & Write for that bucket.
2. Put the account ID, keys and bucket name in `server/.env`.
3. Connect a custom domain to the bucket and set it as `R2_PUBLIC_URL`.
4. In the bucket's CORS policy add (include your live site address too):

       [{"AllowedOrigins":["http://localhost:5173"],
         "AllowedMethods":["PUT"],
         "AllowedHeaders":["content-type"]}]

ID proofs must use a separate private bucket. Set `R2_PRIVATE_BUCKET` to a bucket that is not connected to a public custom domain, and use a CORS policy like this (include your live site origin too):

       [{"AllowedOrigins":["http://localhost:5173"],
         "AllowedMethods":["PUT","GET"],
         "AllowedHeaders":["content-type"]}]

The app only returns short-lived authorized links for viewing those files.

## Bookings and staff roles

- Run `npm run seed` to provision the Super Admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; create Co-Admin and Instructor accounts from the admin studio.
- Public bookings store payment requests only. No card or online payment is collected; Admins/Co-Admins confirm receipts and update balances manually.
- Admins and Co-Admins manage bookings, rosters and slots. Only Admins manage Co-Admin accounts and trip/stay content. Instructors see only their assigned slots and rosters.

## Deploying

- The Vite development server proxies `/api` to `http://localhost:5000`, so the frontend can also be opened through a tunnel without the browser trying to reach its own `localhost`.
- For deployment, set `CLIENT_URL` and `VITE_API_URL` to the live addresses. `VITE_API_URL=/api` works when the frontend host routes `/api` to the backend; otherwise, set it to the backend's absolute URL.
- Behind a hosting proxy set `TRUST_PROXY=1`, so rate limits apply per visitor.
- The frontend host must send every path to `index.html`.

## Not included yet

- Online booking and payment
- Search engine prerendering
- Deleting a file from R2 when you remove it in the admin
- Page transitions
