## Packages
@worldcoin/minikit-react | World App MiniKit integration
date-fns | Formatting relative times (e.g. 2h ago)
framer-motion | Smooth micro-interactions and page transitions
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge tailwind classes without style conflicts

## Notes
- App is mobile-first, designed for World App webview.
- STRICTLY dark mode. `document.documentElement.classList.add('dark')` is enforced.
- Requires standard API endpoints defined in `shared/routes.ts` to be implemented on the backend.
- MiniKit commands (`verify`, `pay`) are mocked/handled in the UI components, expecting the backend `/api/users/verify` and `/api/users/premium` to validate the payloads.
