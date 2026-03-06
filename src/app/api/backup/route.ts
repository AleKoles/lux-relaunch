import { getPayload } from 'payload'
import config from '@payload-config'

export const POST = async (req: Request) => {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config })

  const job = await payload.jobs.queue({ workflow: 'weekly-backup', input: {} })
  void payload.jobs.run()

  return Response.json({ message: 'Backup queued and started', jobId: job.id })
}
