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