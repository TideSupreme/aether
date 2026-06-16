# Red-Team Report: Aether TideCloak Next.js App

## **What it is**

Aether is a Next.js application using `@tidecloak/nextjs` for TideCloak login, token verification middleware/API helpers, DPoP support assets, and client-side Tide E2EE helpers (`doEncrypt` / `doDecrypt`). The app presents a hypercar allocation workflow: login, dashboard, encrypted application submission, viewing encrypted applications, and simulated live draws.

Attacker model used for this audit: **privileged insider with root on the server and/or DB access**. Under this model, we distinguish:

- **What Tide can protect:** cryptographic identity, token validation when correctly enforced by the app, DPoP/key-possession flows when enforced, and E2EE ciphertext confidentiality against database/server-side readers.
- **What the app must still do:** server-side authorization on every sensitive route/API, local embedded JWKS verification or auditable SDK equivalent, DPoP enforcement at resource servers, Forseti/policy-gated business actions, secure deployment secrets, CSP/SRI for mutable client code, and avoiding misleading claims.

## **Posture verdict**

**Mixed / demo-grade posture.** The app has useful TideCloak integration pieces: Tide provider wiring, embedded JWKS configuration, SDK-based server-side token verification on one API and one middleware-protected route, a DPoP helper endpoint with hashed CSP, and client-side E2EE calls. However, the business pages are not server-protected, DPoP enforcement at APIs is not evidenced, Forseti/policy gating is not implemented, E2EE is self-encrypt/localStorage rather than draw-policy governed, and global client-bundle integrity controls are absent.

This is not “unbreakable.” Tide reduces some blast radius, especially for ciphertext stored server-side, but a root/server insider who can modify the Next.js bundle can still attack client-side plaintext before encryption/decryption unless the app adds integrity, deployment, and authorization controls.

## **Findings**

### Finding 1 — Sensitive business pages are not server-side protected

- **Threats:** T-09 server-side JWT verification, T-03 rogue admin, T-02 server compromise
- **Traditional outcome + severity:** **High.** A user can directly request business pages such as `/home`, `/apply`, `/my-apps`, and `/draws`; the only middleware matcher protects `/protected`, not these app pages. Any authorization done only in React/client state is not sufficient for sensitive workflows.
- **Tide neutralization:** TideCloak can verify tokens and roles, but only where the app invokes server-side middleware/API verification. Tide does not automatically protect arbitrary Next.js pages unless the app routes them through middleware or server checks.
- **Mechanism:** Middleware config protects only `/protected` and `/protected/:path*`; business pages are client components and do not perform server-side auth gates.
- **Evidence:**
  - `middleware.ts:7-13` configures `protectedRoutes` only for `"/protected": ["offline_access"]`.
  - `middleware.ts:37-39` applies matcher only to `"/protected"` and `"/protected/:path*"`.
  - `app/home/page.tsx:1` is a client component and uses Tide client state, not server enforcement.
  - `app/apply/page.tsx:1` is a client component.
  - `app/my-apps/page.tsx:1` is a client component.
  - `app/draws/page.tsx:1` is a client component.
- **Residual:** Even if Tide tokens are strong, unprotected server routes/pages can expose UI, logic, metadata, and client-side code paths. If future server actions or APIs are added under these pages without middleware, the gap becomes a direct authorization bypass.

---

### Finding 2 — Server-side JWT verification exists, but exact embedded-JWKS implementation is not auditable in app code

- **Threats:** T-09 server-side JWT verification, T-01 DB breach, T-02 server compromise, T-05 token replay/DPoP
- **Traditional outcome + severity:** **Medium.** The app does perform SDK-based server-side verification for `/api/protected` and `/protected`, and `tidecloak.json` embeds a JWK. However, the app code does not directly show `createLocalJWKSet`, does not show rejection of `createRemoteJWKSet`, and does not explicitly show `iss`, `azp`, `exp`, and `iat` claim validation. This may be handled by `@tidecloak/nextjs`, but that is not evidenced in the submitted files.
- **Tide neutralization:** If the SDK verifies locally against the embedded JWKS and validates issuer/client/time claims, TideCloak protects against forged JWTs and some rogue-admin/server-side token tampering. If not, the app remains vulnerable to weak JWT verification assumptions.
- **Mechanism:** API route extracts a bearer token and passes it to `verifyTideCloakToken(tcConfig, token, [ALLOWED_ROLE])`; middleware uses `createTideCloakMiddleware`.
- **Evidence:**
  - `app/api/protected/route.ts:2-3` imports `verifyTideCloakToken` and `tidecloak.json`.
  - `app/api/protected/route.ts:8-19` extracts a bearer token and calls `verifyTideCloakToken(tcConfig, token, [ALLOWED_ROLE])`.
  - `middleware.ts:4-8` imports and configures `createTideCloakMiddleware` with `tcConfig`.
  - `tidecloak.json:1` includes an embedded `jwk.keys` array and `resource:"myclient"`.
  - No submitted file contains explicit `createLocalJWKSet`, `createRemoteJWKSet`, `iss`, `azp`, `exp`, or `iat` validation logic.
- **Residual:** This is acceptable only if the pinned SDK version is trusted and reviewed. For high-assurance deployments, either audit the SDK implementation or add local verification code that demonstrably uses embedded JWKS and validates `iss`, `azp`/audience/client, `exp`, and `iat`.

---

### Finding 3 — Weak role choice: `offline_access` is treated as authorization

- **Threats:** T-09 server-side JWT verification, T-03 rogue admin
- **Traditional outcome + severity:** **Medium.** The app uses `offline_access` as the allowed role. The code comments state this role is granted to every authenticated user, so this is authentication, not meaningful authorization.
- **Tide neutralization:** TideCloak can enforce role claims, but the app must choose roles that express real business authorization.
- **Mechanism:** `ALLOWED_ROLE` is set to `offline_access`; middleware also protects `/protected` with `offline_access`.
- **Evidence:**
  - `app/api/protected/route.ts:5` sets `const ALLOWED_ROLE = 'offline_access'`.
  - `middleware.ts:9-12` comments that `"offline_access" is granted to every authenticated user` and uses it for `/protected`.
  - `init/realm.json:11-30` defines `appUser` and Tide E2EE roles, but app server checks do not use `appUser`.
- **Residual:** Any authenticated user may access routes intended for higher assurance. Use a real realm/client role such as `appUser`, `collector`, `drawAdmin`, or policy-scoped claims.

---

### Finding 4 — DPoP support page is present, but API/resource-server DPoP enforcement is not evidenced

- **Threats:** T-05 token replay/DPoP, T-06 MiTM, T-02 server compromise
- **Traditional outcome + severity:** **High.** The app includes a DPoP helper route and browser challenge flow, but the protected API accepts a plain `Authorization: Bearer` token and does not explicitly require or verify a DPoP proof header. If the SDK verifier does not enforce token binding, replayed bearer tokens may be accepted.
- **Tide neutralization:** Tide DPoP can reduce replay risk by binding session/token use to a browser-held key, but the app/resource server must enforce possession proof on protected requests.
- **Mechanism:** DPoP auth HTML reads a DPoP key from IndexedDB, signs a challenge, and returns the public JWK/signature. The API route itself only reads the bearer token.
- **Evidence:**
  - `app/tide_dpop/[...path]/route.ts:18-23` serves the DPoP HTML with CSP hashes.
  - `app/tide_dpop/[...path]/route.ts:25-33` returns the page and `Allow-CSP-From: *`.
  - `public/tide_dpop_auth.html:151-168` accesses IndexedDB and retrieves `dpopState`.
  - `public/tide_dpop_auth.html:185-199` accepts a challenge only from `openerOrigin` and posts `pageLoaded`.
  - `public/tide_dpop_auth.html:203-219` signs `dpop-auth-challenge:<challenge>` and returns the public JWK/signature.
  - `app/api/protected/route.ts:8-19` accepts `Authorization: Bearer` and passes only the token to `verifyTideCloakToken`; no submitted code checks a DPoP proof header, `cnf`, nonce, `htm`, `htu`, `iat`, or JWK thumbprint.
- **Residual:** DPoP may still be enforced inside `@tidecloak/nextjs`, but this is not proven by the submitted app code. Confirm SDK behavior or add explicit resource-server DPoP verification.

---

### Finding 5 — Forseti / policy-gated draw logic is absent; draw page is simulated

- **Threats:** T-10 Forseti policy gating, T-03 rogue admin, T-02 server compromise
- **Traditional outcome + severity:** **High.** The app makes claims about TideCloak-enforced policy, tamper-proof draw execution, and a Forseti contract, but no server-side policy-gated operation is implemented. The draw data is hard-coded in the client.
- **Tide neutralization:** Tide/Forseti can gate policy-sensitive actions, but the app must call the policy/Forseti mechanism at the point of business action. Static UI claims do not provide enforcement.
- **Mechanism:** Draws are a local array in a client component; the “execute” button is marked simulated.
- **Evidence:**
  - `app/draws/page.tsx:13-17` hard-codes draw records in the client.
  - `app/draws/page.tsx:27` states outcomes are generated by TideCloak-enforced policy.
  - `app/draws/page.tsx:60-63` presents “Watch Draw Execute (simulated)” and claims a TideCloak-enforced Forseti contract.
  - No submitted file contains a Forseti/policy API call, policy proof validation, or server-side draw execution.
- **Residual:** A rogue admin/server operator can alter draw results, UI, or client code unless draw execution and publication are actually policy-gated and externally verifiable.

---

### Finding 6 — E2EE is self-encrypt/localStorage only; policy-governed sharing/decryption is not implemented

- **Threats:** T-01 DB breach, T-02 server compromise, T-10 policy gating, T-03 rogue admin
- **Traditional outcome + severity:** **Medium.** The app correctly invokes Tide client E2EE helpers, but the data is encrypted for self use and stored in browser `localStorage`. There is no policy-governed recipient, draw contract access, server submission, or verifiable decrypt-at-draw workflow.
- **Tide neutralization:** Tide E2EE can protect ciphertext from DB/server readers when data is encrypted client-side before storage. It does not stop malicious client JavaScript, browser compromise, or a server that modifies the bundle before encryption.
- **Mechanism:** `/apply` encrypts form JSON with `doEncrypt([{ data, tags:['message'] }])` and stores the ciphertext in localStorage. `/my-apps` reads localStorage and decrypts with `doDecrypt`.
- **Evidence:**
  - `app/apply/page.tsx:18` obtains `doEncrypt` from `useTideCloak`.
  - `app/apply/page.tsx:35-40` serializes the form, encrypts it with `doEncrypt`, and stores ciphertext in `localStorage`.
  - `app/my-apps/page.tsx:14` obtains `doDecrypt`.
  - `app/my-apps/page.tsx:21-24` reads `aether-application` from localStorage and decrypts it.
  - `init/realm.json:15-20` defines `_tide_message.selfencrypt` and `_tide_message.selfdecrypt`.
  - `init/realm.json:27-30` grants self-encrypt/self-decrypt and `appUser` through default roles.
- **Residual:** DB/server breach of ciphertext is mitigated only if ciphertext is actually stored server-side unchanged. A server-root attacker can serve modified JS to capture plaintext before `doEncrypt` or after `doDecrypt`. A local browser attacker or XSS can read localStorage ciphertext and potentially interact with the user session.

---

### Finding 7 — Global client-bundle integrity controls are missing; only DPoP helper has CSP hashes

- **Threats:** T-14 client-bundle SRI/CSP, T-02 server compromise, T-04 supply chain
- **Traditional outcome + severity:** **High.** The DPoP helper page has a strong, narrow CSP with inline script/style hashes, but the application as a whole does not define global CSP headers, SRI, Trusted Types, or other client-bundle integrity controls. A compromised server/CDN/build pipeline can alter the React bundle to steal plaintext before encryption.
- **Tide neutralization:** Tide E2EE protects against passive server/DB reads of ciphertext, not against malicious JavaScript delivered by the app origin. App-level CSP/SRI/deployment integrity remains mandatory.
- **Mechanism:** `next.config.js` is empty; no global security headers are configured. The DPoP route has route-local CSP only.
- **Evidence:**
  - `next.config.js:1-4` defines an empty Next config with no headers/CSP/SRI.
  - `app/tide_dpop/[...path]/route.ts:20-23` defines CSP hashes for the DPoP helper page only.
  - `app/tide_dpop/[...path]/route.ts:30-32` returns that CSP only from the DPoP catch-all route.
  - No submitted file defines global `Content-Security-Policy`, SRI for Next chunks, `require-trusted-types-for`, or deployment bundle attestation.
- **Residual:** A privileged insider with server/build access can still exfiltrate application plaintext by modifying client JS, even though Tide cryptography remains sound.

---

### Finding 8 — Setup script uses insecure development defaults and privileged admin automation

- **Threats:** T-01 DB breach, T-02 server compromise, T-03 rogue admin
- **Traditional outcome + severity:** **Medium in dev; High if reused in production.** The init script defaults to `KC_USER=admin` and `KC_PASSWORD=password`, obtains admin tokens, creates realms, toggles IGA, approves/commits change sets, creates an admin user, and assigns the Tide realm admin role. This is powerful automation and must not be exposed or reused with defaults.
- **Tide neutralization:** Tide admin/change-set workflows can reduce unilateral administrative risk when correctly configured, but the bootstrap script itself runs with full admin authority.
- **Mechanism:** Shell script sources `.env.example`, sets default credentials, requests admin tokens, and performs privileged realm/user/role operations.
- **Evidence:**
  - `init/tcinit.sh:12-23` sources `.env.example`.
  - `init/tcinit.sh:35-37` defaults `KC_USER` to `admin` and `KC_PASSWORD` to `password`.
  - `init/tcinit.sh:78-84` posts username/password to obtain an admin token.
  - `init/tcinit.sh:139-151` calls Tide realm setup and toggles IGA.
  - `init/tcinit.sh:160-183` signs and commits change sets.
  - `init/tcinit.sh:190-218` creates an admin user and assigns an admin role.
- **Residual:** If this script, environment, or logs are exposed, a rogue operator can bootstrap or alter privileged configuration. Production should require strong secrets, short-lived bootstrap credentials, approval separation, and no checked-in defaults.

---

### Finding 9 — Supply-chain version ranges are loose

- **Threats:** T-04 supply chain, T-14 client-bundle integrity
- **Traditional outcome + severity:** **Medium.** Dependencies use broad ranges (`16.x`, `19.x`) and a caret range for the TideCloak SDK. Without a submitted lockfile, builds may resolve different code over time.
- **Tide neutralization:** Tide cannot neutralize malicious or compromised application dependencies that run in the server or browser process. The app must pin, lock, scan, and attest builds.
- **Mechanism:** `package.json` allows floating minor/patch or major-family resolutions.
- **Evidence:**
  - `package.json:12-15` uses `"next": "16.x"`, `"react": "19.x"`, `"react-dom": "19.x"`, and `"@tidecloak/nextjs": "^0.13.32"`.
  - No lockfile was submitted for review.
- **Residual:** A compromised package update or dependency confusion event can modify server/client behavior and bypass app-level assumptions.

---

### Finding 10 — Unauthenticated setup/admin routes not found in app, but public DPoP and SSO helper routes exist by design

- **Threats:** T-03 rogue admin, T-05 DPoP, T-06 MiTM
- **Traditional outcome + severity:** **Low / N-A for setup/admin routes.** No unauthenticated Next.js setup or admin API route was found in the submitted application. The public DPoP helper and silent SSO HTML are expected browser-auth support files, not admin routes.
- **Tide neutralization:** Tide does not require setup/admin routes to be public. Admin setup is performed by the local init script with admin tokens.
- **Mechanism:** DPoP route serves static helper HTML with CSP; no `app/admin` or `app/setup` route was submitted.
- **Evidence:**
  - `app/tide_dpop/[...path]/route.ts:25-33` publicly serves the DPoP helper route.
  - `public/silent-check-sso.html:1` posts the SSO status URL to the parent origin.
  - No submitted file defines an `app/admin`, `app/setup`, or unauthenticated admin API route.
- **Residual:** Public helper routes should remain narrowly scoped and immutable. Future setup/admin routes must be explicitly authenticated and role/policy-gated.

## **App-responsibility checklist**

| Area | Status | Evidence | Assessment |
|---|---:|---|---|
| **T-09 server-side JWT verification with embedded JWKS** | **PASS with caveat** | `app/api/protected/route.ts:2-19`; `middleware.ts:4-13`; `tidecloak.json:1` | Server-side SDK verification is used and config includes embedded JWK. However, exact `createLocalJWKSet` use and `iss`/`azp`/`exp`/`iat` checks are not visible in app code. Audit SDK or add explicit verification for high assurance. |
| **T-09 avoid client-only role checks** | **FAIL** | `middleware.ts:37-39`; `app/home/page.tsx:1`; `app/apply/page.tsx:1`; `app/my-apps/page.tsx:1` | Only `/protected` is middleware-protected. Main business pages are client components without server-side route protection. |
| **T-05 DPoP** | **FAIL / partial implementation** | `app/tide_dpop/[...path]/route.ts:18-33`; `public/tide_dpop_auth.html:151-219`; `app/api/protected/route.ts:8-19` | DPoP helper/challenge flow exists. Resource-server/API DPoP proof enforcement is not evidenced; API accepts bearer token only in submitted code. |
| **T-10 Forseti / policy gating** | **FAIL** | `app/draws/page.tsx:13-17`; `app/draws/page.tsx:60-63` | Draws are simulated/static. No Forseti or policy enforcement call is implemented. |
| **T-01/T-02 secrets at rest** | **FAIL for setup defaults; PASS for no app server secret found** | `init/tcinit.sh:35-37`; `init/tcinit.sh:78-84`; `tidecloak.json:1` | No confidential client secret is present; app is public-client. But bootstrap defaults `admin/password` and privileged automation are dangerous if reused. |
| **E2EE: `doEncrypt` / `doDecrypt`** | **PASS for self-E2EE demo; FAIL for policy-governed workflow** | `app/apply/page.tsx:18,35-40`; `app/my-apps/page.tsx:14,21-24`; `init/realm.json:15-30` | Client-side encryption/decryption is implemented for self messages. No policy-governed draw recipient/decrypt path exists. |
| **T-14 client-bundle SRI/CSP** | **FAIL globally; PASS for DPoP helper page only** | `next.config.js:1-4`; `app/tide_dpop/[...path]/route.ts:20-32` | DPoP helper has CSP hashes. The main Next.js app lacks global CSP/SRI/bundle integrity protections. |
| **Unauthenticated setup/admin routes** | **N-A / no finding in app** | No `app/admin` or `app/setup` route submitted; `init/tcinit.sh` is local script | No public setup/admin route found. Bootstrap script remains privileged and must be protected operationally. |

## **Breach blast-radius**

### Exposed under server-root / DB-root / rogue-admin assumptions

- **Client bundle integrity:** A server-root attacker can modify React/Next.js pages to steal plaintext before `doEncrypt` or after `doDecrypt` because global CSP/SRI/deployment integrity is absent (`next.config.js:1-4`).
- **Business page access controls:** `/home`, `/apply`, `/my-apps`, and `/draws` are not covered by middleware; only `/protected` is matched (`middleware.ts:37-39`).
- **Draw integrity:** Draws are hard-coded/simulated and not policy-gated (`app/draws/page.tsx:13-17`, `app/draws/page.tsx:60-63`).
- **Bearer token replay risk:** DPoP helper exists, but API enforcement of DPoP proof is not shown (`app/api/protected/route.ts:8-19`).
- **Bootstrap/admin risk:** Default admin credentials and privileged setup automation increase blast radius if used outside local dev (`init/tcinit.sh:35-37`, `init/tcinit.sh:190-218`).
- **Supply-chain drift:** Floating dependency ranges can alter security behavior between builds (`package.json:12-15`).

### Protected or partially protected by Tide mechanisms

- **JWT signature verification on reviewed paths:** `/api/protected` and `/protected` use TideCloak SDK server-side verification (`app/api/protected/route.ts:18-19`, `middleware.ts:7-13`) with an embedded JWK in config (`tidecloak.json:1`), subject to SDK verification details.
- **E2EE ciphertext confidentiality against passive DB/server readers:** Application form data is encrypted client-side before storage in localStorage (`app/apply/page.tsx:35-40`) and decrypted client-side (`app/my-apps/page.tsx:21-24`). This protects ciphertext content from passive storage readers, not from malicious client code.
- **DPoP browser challenge helper:** The DPoP helper retrieves a browser-held DPoP key and signs a challenge (`public/tide_dpop_auth.html:151-219`) and is served with hash-pinned CSP (`app/tide_dpop/[...path]/route.ts:20-32`).
- **IGA/Tide role mapper setup:** Realm config includes Tide role mapper and E2EE roles (`init/realm.json:15-30`, `init/realm.json:83-90`), but the app must consume these roles/policies correctly.

## **Residual risk**

Tide materially reduces some risks, especially forged identity claims and passive ciphertext exposure, but the current app remains vulnerable to classic web-app and deployment failures:

- A privileged server insider can change the shipped JavaScript and capture plaintext before Tide E2EE operates.
- Server-side auth is applied only to a sample `/protected` route, not the core business pages.
- DPoP is present as a helper flow but not evidenced as enforced at resource-server APIs.
- Forseti/policy-gated draw execution is not implemented.
- SDK internals for local JWKS and claim validation are not visible in the submitted code.
- Inherited Tide/platform residuals remain: **T-12 / T-15 / T-18 / T-19 / T-20** are accepted platform-level residuals outside this app’s direct code. The application must still design for residual risk, monitor platform advisories, pin SDK versions, and maintain incident response.

Recommended next steps:

1. Add middleware matchers or server checks for `/home`, `/apply`, `/my-apps`, `/draws`, and any future APIs.
2. Replace `offline_access` with real application roles/policies.
3. Confirm or implement explicit embedded-JWKS JWT verification using local keys and `iss`/`azp`/`exp`/`iat` validation.
4. Enforce DPoP proof verification on resource-server requests.
5. Implement actual Forseti/policy-gated draw execution and proof publication.
6. Move from self-only E2EE/localStorage demo to policy-governed encrypted submissions.
7. Add global CSP/SRI/build attestation protections.
8. Remove default admin credentials and lock down bootstrap operations.
9. Pin dependencies with a lockfile and supply-chain scanning.
