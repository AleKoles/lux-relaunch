declare global {
  namespace NodeJS {
    interface ProcessEnv {
      PAYLOAD_SECRET: string
      DATABASE_URI: string
      NEXT_PUBLIC_SERVER_URL: string
      VERCEL_PROJECT_PRODUCTION_URL: string
      NEXT_PUBLIC_RECAPTCHA_SITE_KEY?: string
      RECAPTCHA_SECRET_KEY?: string
      GDRIVE_SERVICE_SECRETS_JSON?: string
      GDRIVE_BACKUP_FOLDER?: string
      PROJECT_NAME?: string
      CRON_SECRET?: string
    }
  }
}

// If this file has no import/export statements (i.e. is a script)
// convert it into a module by adding an empty export statement.
export {}
