# Going live

## 1. Vercel
1. Import `hparpia8/fitness` at vercel.com/new. The defaults are right (Vite, `npm run build`, `dist`).
2. Open the PR's preview link. The app is fully usable from here, without sync.

## 2. Supabase
1. Create a project at supabase.com.
2. In **SQL Editor**, run `supabase/migrations/20261225000000_lifts.sql`.
3. In **Authentication**, turn off **Allow new users to sign up**.
4. In **Authentication > Users**, add yourself with an email and password and mark the email confirmed.
5. In Vercel, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production and Preview, then redeploy. The publishable key starts with `sb_publishable_`. Never use the secret key here.

There is no password reset screen. Change the password from the Supabase dashboard.

A free project pauses after a week without use. The app keeps working and shows "Not synced"; resume the project in the dashboard and the queue uploads on the next open.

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
- [ ] Export lifts opens the share sheet
