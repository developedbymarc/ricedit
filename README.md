# Welcome to your Ricedit 👋

This is a university project made in [Expo](https://expo.dev) -- created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

Ricedit is a mobile app for discovering Linux desktop setups and saving the ones you want to try later at
your desktop.
- It’s a structured, filterable take on [r/unixporn](https://www.reddit.com/r/unixporn/).
- Each post has a distro, DE/WM, shell, terminal, a short description, and a link to the full dotfiles repo.
- Saved setups go into a “Try Later” queue, similar to YouTube’s Watch Later.
- Users leave “worked / didn’t work on my machine” reports instead of free-text comments.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

3. Enter any of the below listed mock credentials
    - email: `marc@ricedit.dev`, password: `ricedit2026`
    - email: `joe@ricedit.dev`, password: `kde12345`
    - email: `ram@ricedit.dev`, password: `ram12345`

## Currently implemented features

- First-run walkthrough (shown once) and a Welcome screen.
- Users can sign-up, sign-in, reset/change their passwords.
- Users can view a feed of setups with search and filters (distro, DE/WM, shell).
- Setup details include description, tags, and an “Open repo” button.
- Users can create, edit, and delete their own setups, with a delete confirmation.
- Try Later queue: save a setup with a status (to try, tried, keeper) and change it later.
- Compatibility reports: verdict (worked, needed tweaks, broke), your distro, and a summary under every post representing the sum of verdicts as “4 worked, 1 broke”.
- Profile with your posts, your queue, edit profile, and logout.
- Frontend handling for empty, no-results, loading, and error states.

## Limitations

As of now, the app doesn't operate with a backend. Data is persisted to `AsyncStorage`, and due to its limited capcity, setting post thumbnails is not implemented.

## AI / LLM usage disclosure

In this project AI was used to set a style guide, folder structure, and explain concepts.

AI was not used to directly assist in writing code.

## Phase 1 Submission

[Tagged release](https://github.com/developedbymarc/ricedit/releases/tag/phase-1)
