---
'@wallet-standard/app': patch
---

Emit each wallet once per registration and ignore repeated calls to the same unregister function so it cannot remove a later registration.
