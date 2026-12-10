# Security notes

## Problems found in the first version, and how they're fixed
| # | Problem in the first version | Risk | Fix in this version |
|---|---|---|---|
| 1 | Text from the content files went into links and image tags without escaping quotes | Text typed into the admin could add hidden code to the page (cross-site scripting) | Every value is fully escaped |
| 2 | Links weren't checked (`javascript:` links were possible) | A menu, LinkedIn or button link could run code when clicked | Links must be `https://`, `mailto:`, `tel:`, a `#section` or a site path. Anything else becomes `#` |
| 3 | WhatsApp numbers went into links unchecked | Link tampering | Numbers are reduced to digits only |
| 4 | Admin login used a GitHub token, which could be kept in browser storage | A stolen token gives write access to the whole repository | Google / Firebase sign-in. The site stores no token or password |
| 5 | Tailwind loaded from a third-party script at runtime (a development-only build) | If that server were compromised, so would your site be. It was also slower | Styles are compiled into a local stylesheet. No third-party scripts on the public site |
| 6 | Code embedded directly in the HTML (inline scripts and event handlers) | Made a strict browser security policy impossible | All code is in separate files, under a strict security policy |
| 7 | No security headers | Other sites could embed yours (clickjacking), plus content-type tricks | Browser security policy, frame blocking, HTTPS enforcement, no MIME sniffing, referrer and browser-permission limits |
| 8 | "Anti-inspect" script | Gave a false sense of security: page code is always visible in a browser | Kept as an optional copy deterrent (admin toggle), not presented as security |
| 9 | Changes took a full redeploy | Slow updates | Content is in Firestore, so publishing is instant |

## What protects the site now
- **Firestore security rules**, enforced on Google's servers. Only signed-in users whose **verified** email is in `/admins` can publish, upload, read history or manage admins. Every write is checked: allowed fields only, size limits, the real author's email, server time, and image types only. An admin can't remove themselves.
- **Browser security policy** on the public site: only the site's own scripts run. Injected scripts are blocked even if they somehow reach the page.
- **Admin page:** can't be embedded in another site, isn't indexed by search engines, and isn't cached.
- **Image uploads:** compressed in the browser. SVGs containing scripts or external links are refused.
- **Contact form:** bot trap, minimum fill time, a one-minute limit between submissions, length limits and validation.
- **Preview mode:** only works from the site's own admin, so another site can't fake content through it.

## Tested (automated, 42 checks)
- Unverified-email user who is on the admin list: blocked.
- Signed-in non-admin: blocked from writing content, adding themselves as admin, reading history, listing admins and uploading images.
- Admin trying to fake the author, add extra fields, upload oversized content, upload non-image data, remove themselves, or create a mismatched admin entry: all blocked.
- Attack text in the headline, menu links, LinkedIn link, WhatsApp number, FAQ answer and popup button: shown as plain text or neutralised, with no code run.
- No browser security-policy violations on the site or admin pages; the policy blocks injected scripts.
- Another website trying to fake content through preview mode, or embed the admin page: blocked.
- An open page picks up a new publish without reloading (13 seconds in testing).

## What no website can promise
- Public website text, images and code are always visible to visitors. That's how the web works. Nothing secret should ever go into the site or admin content.
- Account security depends on admins' Google accounts. Keep 2-Step Verification on.
- The Firebase web config (`apiKey`, etc.) is public by design. It identifies the project; it does not grant access.
