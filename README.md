# Cloudflare React + Hono Starter Template

[![Deploy to Cloudflare](https://dc9tbs4a0up9f.cloudfront.net/play-button-v1.svg)](https://deploy.workers.cloudflare.com/)  
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imISHANMALIK/generated-app-20251228-012055)

A production-ready full-stack template for Cloudflare Workers and Pages. Features a modern React frontend with shadcn/ui, Tailwind CSS, and a Hono-powered API backend. Includes type-safe TypeScript, TanStack Query, and seamless development-to-deployment workflow.

## 🚀 Features

- **React 18 + Vite** for fast frontend development and SSR-ready builds
- **Hono** for type-safe API routing on Cloudflare Workers
- **shadcn/ui** with full component library (all primitives pre-installed)
- **Tailwind CSS** with custom design system, animations, and dark mode
- **TanStack Query** for data fetching, caching, and mutations
- **Cloudflare-native** deployment (Workers for API, Pages for static assets)
- **TypeScript** end-to-end with Workers types integration
- **Modern tooling**: Bun, ESLint, Prettier, and automatic type generation
- **Developer experience**: Hot reload, error boundaries, client error reporting
- **Responsive design** with sidebar layout, theme toggle, and mobile support
- **Production-optimized**: Code splitting, tree shaking, and edge caching

## 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Lucide Icons, Framer Motion, React Router |
| **State/Data** | TanStack Query, Zustand, Immer, React Hook Form, Zod |
| **Backend** | Hono, Cloudflare Workers, Cloudflare KV/Durable Objects ready |
| **UI/UX** | Radix UI Primitives, Sonner (toasts), Headless UI, Vaul (drawers) |
| **Charts/Visualization** | Recharts |
| **Dev Tools** | Bun, ESLint, Wrangler, Cloudflare Vite Plugin |
| **Other** | React Router, Date-fns, UUID, DND Kit (sortable/drag) |

## ⚡ Quick Start

1. **One-click deploy**:
   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imISHANMALIK/generated-app-20251228-012055)

2. **Or clone and run locally**:
   ```bash
   git clone <your-repo>
   cd radar-causal-inferen-pa46uxfrz-r0mhd4yxtmj
   bun install
   bun run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (or your configured PORT).

## 📋 Prerequisites

- [Bun](https://bun.sh) (package manager & runtime)
- [Cloudflare CLI (Wrangler)](https://developers.cloudflare.com/workers/wrangler/install-and-update/) for deployment
- Node.js compatible environment (Bun recommended)

## 🏗 Installation & Development

1. **Install dependencies**:
   ```bash
   bun install
   ```

2. **Development server** (frontend + API proxy):
   ```bash
   bun run dev
   ```
   - Frontend: `http://localhost:${PORT:-3000}`
   - API: `http://localhost:${PORT:-3000}/api/*`

3. **Type generation** (Cloudflare bindings):
   ```bash
   bun run cf-typegen
   ```

4. **Linting**:
   ```bash
   bun run lint
   ```

5. **Build for production**:
   ```bash
   bun run build
   ```

## 🔌 Usage Examples

### Frontend Development
- Edit `src/pages/HomePage.tsx` for your app UI
- Use `AppLayout` from `src/components/layout/AppLayout.tsx` for sidebar layouts
- All shadcn/ui components available in `src/components/ui/*`
- API calls: Use TanStack Query with `http://localhost:3000/api/*`
  ```tsx
  const { data } = useQuery({
    queryKey: ['test'],
    queryFn: () => fetch('/api/test').then(res => res.json())
  });
  ```

### Backend API (Cloudflare Workers)
- Add custom routes in `worker/userRoutes.ts` (DO NOT edit `worker/index.ts`)
- Example route:
  ```ts
  app.get('/api/users', (c) => c.json({ users: [] }));
  ```
- Supports CORS, logging, error handling out-of-the-box
- Test: `curl http://localhost:3000/api/test`

### Error Handling
- Client errors auto-reported to `/api/client-errors`
- React Error Boundaries included

## ☁️ Deployment

Deploy to Cloudflare Workers/Pages with one command:

```bash
bun run deploy
```

**Steps**:
1. Login: `wrangler login`
2. Configure: Edit `wrangler.jsonc` (name, bindings, etc.)
3. Deploy: `bun run deploy`
4. Custom domain: Add via Cloudflare Dashboard

**One-click**:
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/imISHANMALIK/generated-app-20251228-012055)

Assets served via Cloudflare Pages, API via Workers. Automatic SPA routing.

## 🤝 Contributing

1. Fork & clone
2. `bun install`
3. Make changes
4. `bun run lint`
5. PR to `main`

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

## 🙌 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [shadcn/ui](https://ui.shadcn.com/)
- Issues: Open a GitHub issue

Built with ❤️ for Cloudflare edge.