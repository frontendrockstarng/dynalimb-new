# Dynalimb website

The website lives in this folder; the design references and original asset
collection remain at the workspace root.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```text
website/
├── public/
│   └── assets/           # Images and logos served from /assets/*
└── src/
    ├── app/              # App Router pages, layout, and global styles
    ├── components/
    │   ├── sections/     # Landing-page sections
    │   └── ui/           # Shared interface components
    ├── hooks/            # Reusable React hooks
    ├── lib/              # Shared utilities and animation helpers
    └── types/            # Shared TypeScript types
```

Add GSAP and section-specific animation code when those sections are defined.
