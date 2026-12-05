# Putting Core Learning on your iPhone

You can do all of this from your iPhone in Safari. It takes about 15 minutes. You'll set up two accounts: Anthropic (pays for the AI) and Vercel (hosts the app for free).

## 1. Get your Anthropic API key

1. Go to [platform.claude.com](https://platform.claude.com/) and sign in.
2. Open **Billing** and add credit. $10 is plenty to start.
3. Set a monthly spending limit so a bug can never run up a big bill. It's under **Settings**, in the limits section. $20 a month is a safe cap.
4. Open the [API keys page](https://platform.claude.com/keys/api-keys) and tap **Create key**. If it asks how you'll connect, choose **Continue with an API key**. Name it `core-learning`, and pick the longest expiry offered.
5. Copy the key (it starts with `sk-ant-`). It's only shown once, so paste it into a note for the next few minutes. Delete that note when you're done.

Never paste the key into the code, GitHub, or a chat. It only goes into Vercel's settings in step 2.

## 2. Put the app online with Vercel

1. Go to [vercel.com/signup](https://vercel.com/signup), choose the free **Hobby** plan, and sign up with **Continue with GitHub**.
2. Tap **Add New…** then **Project**. Find `core-learning` in the list and tap **Import**. If it isn't listed, tap the option to adjust GitHub permissions and give Vercel access to that repository.
3. Leave the framework setting as **Other** and the build settings as they are.
4. Open **Environment Variables** and add two:
   - Name `ANTHROPIC_API_KEY`, value: the key from step 1.
   - Name `APP_PASSCODE`, value: a passcode you make up (at least 8 characters). The app asks for it once. It stops anyone who finds your app's web address from spending your AI credit.
5. Tap **Deploy** and wait a minute. Vercel gives you an address like `core-learning-something.vercel.app`.

## 3. Add it to your home screen

1. Open that address in **Safari** on your iPhone.
2. Tap the **Share** button, then **Add to Home Screen**, then **Add**.
3. Open Core Learning from your home screen, type your passcode, and tap **Save and test**. You should see "Connected."

Always open it from the home-screen icon. The home-screen app keeps its own saved progress, separate from Safari.

## Good to know

- **Updates are automatic.** Whenever new code is merged into the `main` branch on GitHub, Vercel redeploys within a minute or two.
- **Changing the key or passcode:** in Vercel, open the project, then **Settings** → **Environment Variables**, edit the value, then go to **Deployments**, tap the **…** next to the newest one, and choose **Redeploy**. Changes only take effect after a redeploy.
- **Your progress lives only on your phone.** Use **Settings → Back up progress** in the app now and then, and save the file to iCloud Drive. If you delete the home-screen app, its progress goes with it unless you have a backup.
- **Cost:** each lesson is roughly $0.15 to $0.30 of AI use (writing the lesson plus grading your typed answers). One lesson a day comes to about $5 to $9 a month. These are estimates; your Anthropic Billing page shows the real numbers.
- **If something breaks:** the app shows the error message. "Wrong passcode" means the passcode in the app doesn't match `APP_PASSCODE`. "API key was rejected" means `ANTHROPIC_API_KEY` is wrong. "Out of credit" or a spending-limit message means you need to top up in the Anthropic Console.
