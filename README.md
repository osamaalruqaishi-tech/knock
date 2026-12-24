# Knock

A phone web app that puts a short activity in front of social media. It needs no build step and no server: choices and history stay in the browser (localStorage).

- `index.html`, `knock.css`: page and styles
- `content.js`: apps, activities, quiz questions and stories
- `knock.js`: everything else

The iPhone side is one Shortcuts automation. Its steps are on the page, under **Set up**.

## Home Screen app

Added to an iPhone's Home Screen, Knock runs full screen as an app (`manifest.webmanifest`, `splash/`) and also opens offline (`sw.js`).

iPhone gives that app its own storage, and links always open Safari. So there is one place for keys at a time: after "I added the app", the Safari page only sends the person to the app. Choices and today's keys move across in the `knock_setup` cookie, which iPhone copies when the app is added (iOS 17.2 or later).
