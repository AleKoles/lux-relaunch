# apps/web

The Next.js 15 application consuming the `@luxmedien/*` packages.

## Quick Start

```bash
# Install dependencies (from root)
pnpm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your credentials

# Start development
pnpm dev

# Access the site at http://localhost:3000
# Access Payload admin at http://localhost:3000/luxadmin
```

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── (frontend)/          # Public-facing routes
│   │   │   ├── [slug]/           # Dynamic pages (home, about, etc.)
│   │   │   ├── posts/            # Blog posts
│   │   │   ├── jobs/             # Job listings
│   │   │   ├── search/           # Search page
│   │   │   ├── layout.tsx        # Root layout with Header/Footer
│   │   │   ├── page.tsx          # Homepage
│   │   │   └── globals.css       # Global styles
│   │   ├── (payload)/            # Payload CMS routes
│   │   │   └── luxadmin/         # Admin panel
│   │   └── api/                  # API routes
│   ├── components/               # App-specific components
│   ├── providers/                # React context providers
│   ├── utilities/                # Helper functions
│   ├── i18n/                     # Next-intl configuration
│   ├── migrations/               # Database migrations
│   └── payload-types.ts          # Generated types (auto-generated)
├── public/                       # Static assets
└── package.json
```

## Available Scripts

```bash
# Development
pnpm dev                    # Start dev server with Turbopack
pnpm dev:prod              # Build and start production locally

# Building
pnpm build                 # Build for production
pnpm start                 # Start production server

# Code Quality
pnpm lint                  # Run ESLint
pnpm lint:fix              # Fix ESLint issues
pnpm check-types           # Run TypeScript check

# Payload
pnpm payload               # Payload CLI
pnpm generate:types        # Generate TypeScript types
pnpm generate:importmap    # Generate import map
pnpm migrate               # Run database migrations
pnpm migrate:create        # Create new migration
```

## Environment Variables

### Required

```bash
DATABASE_URI=postgresql://user:password@localhost:5432/payload
PAYLOAD_SECRET=your-secret-key-here
```

### Optional

```bash
# Email
EMAIL_FROM=noreply@example.com
MANDRILL_API_KEY=your-mandrill-key

# Analytics
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
GOOGLE_ADS_ID=AW-XXXXXXXXXX
META_PIXEL_ID=XXXXXXXXXX

# Cron
CRON_SECRET=your-cron-secret
```

## Creating Pages

### Static Page

Pages are created in Payload CMS admin (`/luxadmin`). The `[slug]` route automatically handles them.

### Dynamic Route

```typescript
// src/app/(frontend)/custom/[id]/page.tsx
import { RenderLayouts } from '@luxmedien/ui/blocks'

export default async function CustomPage({ params }: { params: { id: string } }) {
  const data = await fetchCustomData(params.id)

  return (
    <main>
      <h1>{data.title}</h1>
      <RenderLayouts blocks={data.layout} />
    </main>
  )
}
```

## API Routes

```typescript
// src/app/api/custom/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json()

  // Process request

  return NextResponse.json({ success: true })
}
```

## Customizing the Header/Footer

The Header and Footer are imported from `@luxmedien/ui`. To customize:

1. Create a custom component in `src/components/`
2. Replace the import in `src/app/(frontend)/layout.tsx`

## Adding Custom Styles

Edit `src/app/(frontend)/globals.css`:

```css
@import 'tailwindcss';
@import '@luxmedien/tailwind-preset';

/* Your custom styles */
.my-custom-class {
  @apply bg-primary text-primary-foreground;
}
```

## Database Migrations

```bash
# Create migration after schema changes
pnpm migrate:create

# Run migrations
pnpm migrate

# Reset (⚠️ deletes data)
pnpm migrate:reset
```

## Deployment

### Vercel

1. Connect repository to Vercel
2. Set Root Directory to `apps/web`
3. Add environment variables
4. Deploy

### Docker

See the [Deployment Guide](../../docs/deployment.md).

## Troubleshooting

See the [Troubleshooting Guide](../../docs/troubleshooting.md).

## Links

- [Main Documentation](../../docs/README.md)
- [Package Documentation](../../packages/payload-core/README.md)
- [UI Components](../../packages/ui/README.md)

  git subtree split --prefix=apps/web -b temp-web-template
  git push web-template temp-web-template:main --force
  git branch -D temp-web-template
