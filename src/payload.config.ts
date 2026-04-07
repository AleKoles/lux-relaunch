import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { payloadCorePlugin, backupTask } from '@luxmedien/payload-core'
import { defaultLexical } from '@luxmedien/payload-core/fields'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'
import { en } from '@payloadcms/translations/languages/en'
import { de } from '@payloadcms/translations/languages/de'
import { customTranslations } from '@luxmedien/payload-core/i18n'
import { migrations } from './migrations/index'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  routes: {
    admin: '/luxadmin',
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en, de },
    translations: customTranslations,
  },
  admin: {
    components: {},
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: 'users',
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  editor: defaultLexical,
  db: postgresAdapter({
    prodMigrations: migrations,
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  email: nodemailerAdapter({
    defaultFromAddress: process.env.EMAIL_FROM || 'noreply@example.com',
    defaultFromName: process.env.SITE_NAME || 'My Site',
    transportOptions: {
      host: 'smtp.mandrillapp.com',
      port: 587,
      auth: {
        user: 'lux-medien',
        pass: process.env.MANDRILL_API_KEY,
      },
    },
  }),
  cors: [getServerSideURL()].filter(Boolean),
  plugins: [
    payloadCorePlugin({
      // Landing pages: disabled by default — opt in explicitly:
      // landingPages: { enabled: true },
      jobs: {}, // enabled by default
      apiKeys: {}, // enables API keys collection + page ingest endpoints
      plugins: {
        search: { collections: ['posts'] },
        seo: {
          getSiteName: async (req) => {
            const config = await req.payload.findGlobal({ slug: 'configuration', depth: 0 })
            return config.company ?? undefined
          },
        },
      },
    }),
  ],
  secret: process.env.PAYLOAD_SECRET || 'secret',
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        if (req.user) return true
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${process.env.CRON_SECRET}`
      },
    },
    tasks: [backupTask],
    workflows: [
      {
        slug: 'weekly-backup',
        label: 'Weekly Backup',
        schedule: [
          {
            cron: '0 2 * * 0',
            queue: 'default',
          },
        ],
        inputSchema: [],
        handler: async ({ tasks }) => {
          await tasks.backup('1', {})
        },
      },
    ],
  },
})
