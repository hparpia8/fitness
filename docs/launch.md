# Going live

## 1. Vercel
1. Import `hparpia8/fitness` at vercel.com/new. The defaults are right (Vite, `npm run build`, `dist`).
2. Open the PR's preview link. The app is fully usable from here, without sync.

## 2. Supabase
1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/migrations/20261225000000_lifts.sql`.
3. In **Authentication**, open the email sign-in settings. Keep new sign-ups and **Confirm email** on, and set the minimum password length to 8.
4. In the **Authentication** email templates, replace two of them. The app asks for a typed code, so the default link emails won't work.

   | Template | Subject | Body |
   |---|---|---|
   | Confirm sign up | Your PR code | `supabase/templates/confirm-sign-up.html` |
   | Reset password | Your PR code | `supabase/templates/reset-password.html` |

5. Link it to Vercel. Copy the project URL and publishable key from **Connect** in Supabase. In Vercel, **Settings > Environment Variables**, add them for Production and Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (starts with `sb_publishable_`; never use the secret key here)
6. In Vercel, redeploy. The values are baked in when the app builds.

### Before anyone else signs up: email
Supabase's built-in email is for testing. It only delivers to members of your Supabase project's team, 2 messages an hour. That's enough to create your own account. For everyone else, connect an email provider (Resend, Postmark and similar) under custom SMTP in **Authentication**, and verify `hparpia.com` with that provider. Supabase then starts at 30 messages an hour, which you can raise.

Don't turn on Supabase's CAPTCHA setting: the app doesn't send CAPTCHA answers, so every sign-in would fail.

### Good to know
- To delete someone's account, delete the user in **Authentication > Users**. Their lifts go with it.
- A free project pauses after a week without use. The app keeps working and shows "Not synced"; resume the project in the dashboard and the queue uploads on the next open.

## 3. Domain
1. In Vercel, **Settings > Domains**, add `pr.hparpia.com`.
2. Add the CNAME record Vercel shows for `pr` wherever `hparpia.com`'s DNS lives.
3. Wait for the certificate, then install the app from this address. **Pick the final address before logging anything you care about:** saved lifts belong to the address, and moving means signing in again to get them back.

## 4. On a real iPhone
Install first: open the address in Safari, **Share > Add to Home Screen**. Safari and the installed app keep separate data.

- [ ] Opens full screen, nothing under the notch or home bar
- [ ] Tap an exercise: the number keypad comes up on Weight by itself, and the page doesn't zoom
- [ ] Save is visible above the keypad
- [ ] A repeat exercise takes under 10 seconds
- [ ] Tap the date: the iOS date picker opens
- [ ] Drag a sheet down: it follows your finger and closes
- [ ] Swipe back from an exercise's history
- [ ] Airplane mode, force quit, reopen, log a lift, force quit, reopen: it's still there
- [ ] Turn airplane mode off: the cloud icon shows it's backed up
- [ ] Settings > Display > Text Size at the largest: still usable
- [ ] Dark mode
- [ ] VoiceOver reads the confirmation and Undo after a save
- [ ] Create an account: switch to Mail for the code and back, and the app still waits for it
- [ ] Export lifts opens the share sheet
