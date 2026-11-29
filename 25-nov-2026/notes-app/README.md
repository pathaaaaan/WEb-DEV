# Pocket Notes

A small notes app with username/password signup, sign-in, and private notes.

## Run it

From this folder, install the packages and start the server:

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Create an account on the
sign-up page, then save notes from your notes page.

## How sign-in works

1. The server hashes your password before keeping it.
2. After sign-up or sign-in, the server creates a JWT that expires in one hour.
3. The browser saves that token in `localStorage` and sends it with requests for
   notes. The server checks the token before returning or changing your notes.
4. Sign out removes the token from `localStorage`.

This learning app keeps accounts and notes in memory, so they are cleared when
the server stops. It uses a development-only JWT key if `JWT_SECRET` is not set.
For a real deployment, set a private `JWT_SECRET`, use a database, serve over
HTTPS, and use a more secure session approach such as an `HttpOnly` cookie.
