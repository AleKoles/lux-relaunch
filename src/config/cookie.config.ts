import type { CookieConfig } from '@luxmedien/ui/cookie-consent'

export const cookieConfig: CookieConfig = {
  groups: [
    {
      id: 'essential',
      nameKey: 'groups.essential.name',
      descriptionKey: 'groups.essential.description',
      services: [
        {
          id: 'session',
          nameKey: 'services.session.name',
          descriptionKey: 'services.session.description',
          required: true,
        },
        {
          id: 'security',
          nameKey: 'services.security.name',
          descriptionKey: 'services.security.description',
          required: true,
        },
        {
          id: 'preferences',
          nameKey: 'services.preferences.name',
          descriptionKey: 'services.preferences.description',
          required: true,
        },
      ],
    },
    {
      id: 'analytics',
      nameKey: 'groups.analytics.name',
      descriptionKey: 'groups.analytics.description',
      services: [
        {
          id: 'google-analytics',
          nameKey: 'services.google-analytics.name',
          descriptionKey: 'services.google-analytics.description',
          required: false,
        },
        {
          id: 'heatmaps',
          nameKey: 'services.heatmaps.name',
          descriptionKey: 'services.heatmaps.description',
          required: false,
        },
      ],
    },
    {
      id: 'marketing',
      nameKey: 'groups.marketing.name',
      descriptionKey: 'groups.marketing.description',
      services: [
        {
          id: 'google-ads',
          nameKey: 'services.google-ads.name',
          descriptionKey: 'services.google-ads.description',
          required: false,
        },
        {
          id: 'facebook-pixel',
          nameKey: 'services.facebook-pixel.name',
          descriptionKey: 'services.facebook-pixel.description',
          required: false,
        },
      ],
    },
    {
      id: 'comfort',
      nameKey: 'groups.comfort.name',
      descriptionKey: 'groups.comfort.description',
      services: [
        {
          id: 'youtube-embeds',
          nameKey: 'services.youtube-embeds.name',
          descriptionKey: 'services.youtube-embeds.description',
          required: false,
        },
        {
          id: 'maps',
          nameKey: 'services.maps.name',
          descriptionKey: 'services.maps.description',
          required: false,
        },
        {
          id: 'recaptcha',
          nameKey: 'services.recaptcha.name',
          descriptionKey: 'services.recaptcha.description',
          required: false,
        },
      ],
    },
  ],
}
