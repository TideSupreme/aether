# Aether

> the first allocation platform where applicants prove they meet objective criteria without ever revealing their identity, and a random draw executes that even the manufacturer…

## Why use it

Every serious hypercar buyer knows the ritual: years of “building a relationship” with dealers, only to watch the next limited-allocation slot quietly go to the guy who spent more last quarter or happens to golf with the regional manager. The factory claims it’s fair. The buyer has zero way to prove it wasn’t rigged.

We built Aether — the first allocation platform where applicants prove they meet objective criteria without ever revealing their identity, and a random draw executes that even the manufacturer cannot predict or steer once entries close.

Here’s why only TideCloak makes this possible.

The entire black market exists because someone has to be trusted to maintain the list, verify eligibility, and pick the winners. TideCloak removes that trusted operator entirely.

An applicant encrypts their qualification proof — prior ownership, service history, no flips — under their own identity key. The server physically cannot read it. A policy-bound Forseti contract then runs the draw: the outcome is random, collectively generated, and cryptographically verifiable by anyone after the fact. No dealer, no executive, no single point of corruption can change who wins.

Without TideCloak you’d need a trusted custodian to hold the keys or a central party to run the lottery. With TideCloak, that custodian simply doesn’t exist — the math replaces the trust.

This is for the buyers who have been passed over for years, the manufacturers tired of the resentment and lawsuits, and the regulators who want to see proof the process was clean.

Only TideCloak makes a hypercar allocation you can mathematically prove was fair.

## What it is

A [Next.js](https://nextjs.org) app secured with [TideCloak](https://tidecloak.com) — decentralized identity where keys are split across a network, so **no single server (not even this app) ever holds a usable copy**. Login, sessions, and the app's sensitive data are protected by that model.

## Prerequisites

- **Node.js 20+**
- **Docker** (to run TideCloak locally)
- **`jq`** and **`curl`** (used by the init script)

## Run it locally

**1. Start TideCloak** (the public dev image — has a pre-configured entrypoint, do *not* append `start-dev`):

```bash
docker run -d --name tidecloak -p 8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=password \
  tideorg/tidecloak-dev:latest

# wait until it answers:
until curl -sf http://localhost:8080 >/dev/null; do sleep 3; done
```

**2. Install and initialise** (the init script wires up TideCloak — see below):

```bash
cd app
npm install
npm run init
```

**3. Start the app:**

```bash
npm run dev
```

Open **http://localhost:3000**.

## Initialising TideCloak (what `npm run init` does)

`npm run init` runs [`init/tcinit.sh`](app/init/tcinit.sh) against your local TideCloak and:

- creates the **`nextjs-test`** realm and the **`myclient`** client,
- enables the **Tide IdP** and **IGA** (identity governance),
- creates an **`admin`** user and prints an account-link invite,
- writes the adapter config to **`tidecloak.json`**, which the app reads.

TideCloak admin console: **http://localhost:8080** (`admin` / `password`).

## Using it

# Aether

## What it is
Aether is the first verifiably fair hypercar allocation platform. Applicants submit cryptographically attested qualifications under hidden identities. A TideCloak-enforced random draw produces outcomes that even the manufacturer cannot predict or influence.

## How to run
```bash
cd app
npm install
npm run dev
```

## Pages & features
- `/` — Beautiful login hero (Continue with Tide)
- `/home` — Dashboard with stats + quick links to all features
- `/apply` — Submit encrypted qualifications (core Tide primitive: doEncrypt)
- `/my-apps` — Decrypt and view your own applications (doDecrypt)
- `/draws` — Public verifiable draw results

## What's mocked vs real
- Encryption/decryption: Real TideCloak primitives (doEncrypt / doDecrypt)
- Draw execution: Simulated UI with realistic Forseti contract language (production would use on-ledger Forseti)
- Persistence: localStorage for demo (real deployment would use server-side encrypted blobs)

---

Built on [TideCloak](https://tidecloak.com). The product story is in **[pitch.md](pitch.md)**.
