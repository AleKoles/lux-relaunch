'use client'

import React from 'react'
import { useTranslations } from 'next-intl'
import { FormBlock } from '@luxmedien/ui/blocks/form-block'

const FormBlockWrapper: React.FC<Record<string, unknown>> = (props) => {
  const t = useTranslations('form')
  return <FormBlock {...props} t={t} />
}

export default FormBlockWrapper
