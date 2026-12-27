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

## Cloudflare R2

1. Create a bucket and an API token with Object Read & Write for that bucket.
2. Put the account ID, keys and bucket name in `server/.env`.
3. Connect a custom domain to the bucket and set it as `R2_PUBLIC_URL`.
4. In the bucket's CORS policy add (include your live site address too):

       [{"AllowedOrigins":["http://localhost:5173"],
         "AllowedMethods":["PUT"],
         "AllowedHeaders":["content-type"]}]

## Deploying

- Set `CLIENT_URL` and `VITE_API_URL` to the live addresses.
- Behind a hosting proxy set `TRUST_PROXY=1`, so rate limits apply per visitor.
- The frontend host must send every path to `index.html`.

## Not included yet

- Online booking and payment
- Search engine prerendering
- Deleting a file from R2 when you remove it in the admin
- Page transitions
