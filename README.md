# workforce-connect

Static helper page for Workforce's GitHub App Manifest flow.

This page runs entirely in the browser with no backend, no analytics, and no external resources.
It reads setup parameters from the URL fragment (`#...`) to submit a GitHub App manifest form to `https://github.com`, then displays the returned one-time `state:code` pair to paste into the `fc` terminal.
