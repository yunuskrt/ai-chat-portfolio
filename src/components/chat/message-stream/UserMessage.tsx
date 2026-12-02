import React from 'react'
import { useTranslations } from 'next-intl'

type Props = {
  id: string
  text: string
}

const SLASH_ONLY = /^\/\S+$/

const UserMessage = ({ id, text }: Props) => {
  const t = useTranslations('chat.message')
  const isCommand = SLASH_ONLY.test(text)

  return (
    <div data-message-id={id} className="flex justify-end">
      <p
        className={`max-w-[85%] rounded-2xl rounded-br-xs border border-line bg-soft px-4 py-2 text-base break-words text-ink ${isCommand ? 'font-mono' : ''}`}
      >
        <span className="sr-only">{`${t('you')}: `}</span>
        {text}
      </p>
    </div>
  )
}

export default UserMessage
