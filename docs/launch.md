# Going live

## 1. Vercel
1. Import `hparpia8/fitness` at vercel.com/new. The defaults are right (Vite, `npm run build`, `dist`).
2. Open the PR's preview link. The app is fully usable from here, without sync.

## 2. Supabase
Dashboard links below open your project; `_` is filled in when you pick it.

1. Create a project at supabase.com.
2. In **SQL Editor**, run each file in `supabase/migrations`, oldest first: `20261225000000_lifts.sql`, then `20261226000000_workouts.sql`.
3. In [**Authentication > Sign In / Providers**](https://supabase.com/dashboard/project/_/auth/providers), keep new sign-ups on. Open **Email**, turn **Confirm email** off, set the minimum password length to 8, and save.
4. Link it to Vercel. Copy the project URL and publishable key from **Connect** in Supabase. In Vercel, **Settings > Environment Variables**, add them for Production and Preview:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (starts with `sb_publishable_`; never use the secret key here)
5. In Vercel, redeploy. The values are baked in when the app builds.

Accounts now work, with no emails. Two limits until you do the optional part below: a forgotten password can't be reset, and nobody has to prove an email address is theirs.

### Optional: emailed codes and password reset
1. Connect an email provider. Free projects created since June 3, 2026 can't edit email templates without one, and Supabase's built-in email only reaches your own project team. With Resend: add `hparpia.com` under **Domains**, add the DNS records it shows, wait for **Verified**, then create an API key.
2. In [**Authentication > Emails > SMTP Settings**](https://supabase.com/dashboard/project/_/auth/smtp), turn on custom SMTP: sender `benchmate@hparpia.com`, name `Benchmate`, host `smtp.resend.com`, port `465`, username `resend`, password: the API key. It starts at 30 emails an hour; raise it in **Authentication > Rate Limits**.
3. In [**Authentication > Emails > Templates**](https://supabase.com/dashboard/project/_/auth/templates), replace two templates. The app asks for a typed code, so the default link emails won't work.

   | Template | Subject | Body |
   |---|---|---|
   | Confirm sign up | Your Benchmate code | `supabase/templates/confirm-sign-up.html` |
   | Reset password | Your Benchmate code | `supabase/templates/reset-password.html` |

4. Turn **Confirm email** back on. Do this last, or new accounts wait for a code that never comes.

### Good to know
- Don't turn on Supabase's CAPTCHA setting: the app doesn't send CAPTCHA answers, so every sign-in would fail.
- To delete someone's account, delete the user in **Authentication > Users**. Their lifts go with it.
- A free project pauses after a week without use. The app keeps working and shows "Not synced"; resume the project in the dashboard and the queue uploads on the next open.

## 3. Domain
1. In Vercel, **Settings > Domains**, add `benchmate.hparpia.com`.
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
- [ ] Turn airplane mode off: the word Offline goes away, and Profile says "Backed up"
- [ ] Settings > Display > Text Size at the largest: still usable
- [ ] Dark mode
- [ ] VoiceOver reads the confirmation and Undo after a save
- [ ] Create an account, and see "Backed up"
- [ ] If emailed codes are on: switch to Mail for the code and back, and the app still waits for it
- [ ] Export in Profile opens the share sheet
