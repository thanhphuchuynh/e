# Setup

Do these steps once. Keep every key and secret out of chat, issues and
commits. They go only into `.env.local` on your computer and into the
Vercel project settings.

## 1. OpenRouter (the AI)

1. Create an account at https://openrouter.ai.
2. Buy 10 US dollars of credit.
3. Create an API key. Give the key a credit limit (for example 10 US
   dollars), so a bug cannot run up a large bill.
4. Keep the key for steps 4 and 5. It is `OPENROUTER_API_KEY`.

The app uses Claude Haiku 5.5 for every AI action. The model names are in
`src/lib/ai.ts` (`MODELS`).

## 2. Neon (the database)

1. Create a project at https://neon.tech.
2. Copy the pooled connection string. It is `DATABASE_URL`.
3. Create the tables:

   ```sh
   DATABASE_URL='postgres://…' npm run db:schema
   ```

   It prints `applied 8 statements`. Running it again is safe.

## 3. Google Cloud (sign-in)

1. In https://console.cloud.google.com, create a project, then
   APIs & Services › OAuth consent screen. Choose External and add your
   own Google account as a test user.
2. Credentials › Create credentials › OAuth client ID › Web application.
3. Add these authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-vercel-domain>/api/auth/callback/google` (add it after
     step 4 gives you the domain)
4. Copy the client ID (`AUTH_GOOGLE_ID`) and the client secret
   (`AUTH_GOOGLE_SECRET`).

## 4. Vercel (hosting)

1. Import the GitHub repository at https://vercel.com/new.
2. Add these environment variables:

   | Name | Value |
   | --- | --- |
   | `OPENROUTER_API_KEY` | from step 1 |
   | `DATABASE_URL` | from step 2 |
   | `AUTH_SECRET` | the output of `npx auth secret` |
   | `AUTH_GOOGLE_ID` | from step 3 |
   | `AUTH_GOOGLE_SECRET` | from step 3 |
   | `ALLOWED_EMAIL` | the one Google account that may sign in |

3. Deploy. Then add the Vercel domain's redirect URI in step 3.3.

## 5. Local work

1. Put the same six variables in `.env.local` (see `.env.example`). The
   file is ignored by git.
2. For a local database instead of Neon, run `docker compose up -d` and use
   `DATABASE_URL=postgres://postgres:postgres@db.localtest.me:5432/main`,
   then `npm run db:schema`.
3. Check the AI key and the model:

   ```sh
   npm run ai:smoke
   npm run ai:smoke -- word resilient
   ```

4. Run the app with `npm run dev` and open http://localhost:3000.
5. To judge the US voice, open http://localhost:3000/dev/voices.

## 6. First check after deploying

1. On your phone, sign in with the allowed account.
2. Look up a word, star it, then practice it.
3. Sign in with another Google account. It must be refused.
4. In the Vercel logs, each AI call writes one line such as
   `{"ai":"word","model":"…","ms":5200,"in":900,"out":1400}`. Note the
   seconds and tokens for the first ten lookups.
