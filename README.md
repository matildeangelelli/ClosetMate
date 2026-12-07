# ClosetMate

A mobile-first closet catalog. This first page lets you photograph a garment, send it to OpenAI from a server route, and save the piece in this browser.

## Run it

Node.js 20 or newer is required. On this Mac it is installed at `~/.local/node` and is not on the default PATH.

```bash
export PATH="$HOME/.local/node/bin:$PATH"
cd "/Users/matildeangelelli/Desktop/My Closet"
npm install
```

Put your OpenAI key in `.env.local`:

```bash
OPENAI_API_KEY=sk-...
```

Then start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Photos you add stay in `localStorage` for this browser. Each upload calls OpenAI and uses credits on that key.

Outfit planning and saved outfits are not built yet.
