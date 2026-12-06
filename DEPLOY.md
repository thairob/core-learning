# Putting Core Learning on your iPhone

You can do all of this in Safari on your iPhone. It takes about 15 minutes.

## What each service does

- **GitHub** stores the app's code. You already have an account, and the code lives at github.com/thairob/core-learning.
- **GitHub Pages** is a free feature of GitHub that puts a website online straight from that code. Your app will live at **https://thairob.github.io/core-learning/**. Every time the code on the `main` branch changes, GitHub rebuilds the site by itself.
- **Anthropic** makes Claude, the AI that writes your lessons and checks your answers. You pay Anthropic a little for each lesson. The **Claude Console** (platform.claude.com) is Anthropic's website where you add credit and create your key.
- An **API key** is a long password that lets the app use your Anthropic account. It starts with `sk-ant-`. It's saved only on your phone, inside the app, and the app sends it only to Anthropic.

## Tip: seeing GitHub's Settings on an iPhone

GitHub's phone layout hides some menus. If you can't find a button below, tap the **aA** icon on the left of Safari's address bar, then **Request Desktop Website**. The page gets small, but every button shows up. You can pinch to zoom.

## Part 1: Turn on GitHub Pages (do this before merging)

1. In Safari, go to **github.com/thairob/core-learning** and sign in if asked.
2. Tap **Settings** (in the row of tabs near the top of the repository, at the far right).
3. In the left-hand menu, tap **Pages**.
4. Under **Build and deployment**, find **Source** and change it to **GitHub Actions**. It saves by itself.

## Part 2: Merge the pull request

A pull request is a proposed change to the code. Merging it puts the app onto the `main` branch, which is what GitHub Pages publishes.

1. Go to **github.com/thairob/core-learning/pull/1**.
2. Scroll to the bottom and tap **Merge pull request**, then **Confirm merge**.
3. Tap the **Actions** tab at the top of the repository. You'll see a run called **Publish to GitHub Pages**. Wait until it shows a green check mark. This takes about a minute.
4. If it shows a red X instead, tap it, then tap **Re-run all jobs**. If it fails again, tell me what it says.

## Part 3: Get your Anthropic API key

1. Go to **platform.claude.com** and sign in.
2. Open **Billing** and add credit. $10 is plenty to start.
3. Set a monthly spending limit, so a mistake can never run up a big bill. It's under **Settings**, in the limits section. $20 a month is a safe cap.
4. Go to **platform.claude.com/keys/api-keys** and tap **Create key**. If it asks how you'll connect, choose **Continue with an API key**. Fill in the form:
   - **Name:** `core-learning`
   - **Expires:** **Never**, or the longest choice offered. A short expiry makes the key stop working later.
   - **Linked account:** leave it on your own name, marked "(you)".
   - **Scope:** pick your workspace (usually called **Default**). Don't pick **Organization**: keys scoped to the whole organization need an extra setting the app doesn't have.
5. Tap the copy button next to the key on the screen that appears right after you create it. That's the only time the Console shows the whole key. The list of keys afterward shows a shortened version that won't work. If you lose the key, delete it and create a new one.

Don't paste the key into GitHub, a chat, or an email. It only goes into the app in Part 4.

## Part 4: Add the app to your home screen and paste your key

1. In Safari, go to **https://thairob.github.io/core-learning/**.
2. Tap the **Share** button (the square with an arrow pointing up), scroll down, and tap **Add to Home Screen**, then **Add**.
3. Close Safari and open **Core Learning** from your home screen.
4. The app asks for your API key. Tap the box, tap **Paste**, then tap **Save and test**.
5. When you see "Key works. You're all set.", the app opens. Pick a field, or let it choose.

Always open the app from the home-screen icon. The home-screen app keeps its own saved key and progress, separate from Safari.

No key yet? Type `demo` instead of a key to click through with sample lessons that cost nothing. Paste your real key in **Settings** when you have it.

## Good to know

- **Changing or removing the key:** in the app, tap **Settings**. Paste a new key and tap **Save and test**, or tap **Remove key from this phone**. If you think someone copied your key, delete it on the Claude Console's API keys page and create a new one.
- **Who can use your key:** anyone holding your unlocked phone could find it, so the spending limit from Part 3 matters. The key is never in the code on GitHub.
- **Updates are automatic.** When new code is merged into `main`, GitHub republishes the site within a couple of minutes. The app picks up the new version the second time you open it.
- **Your progress lives only on your phone.** Use **Settings → Back up progress** now and then, and save the file to iCloud Drive. If you delete the home-screen app, its key and progress go with it unless you have a backup.
- **Cost:** each lesson is roughly $0.15 to $0.30 of AI use (writing the lesson plus checking your typed answers). One lesson a day comes to about $5 to $9 a month. These are estimates. The Billing page in the Claude Console shows the real numbers.
- **If something breaks,** the app shows a plain message:
  - "didn't accept your API key": the key is wrong or was deleted. Paste it again in Settings.
  - "spending limit" or "out of credit": add credit or raise the limit in the Claude Console.
  - "Couldn't reach Anthropic": check your internet connection.
