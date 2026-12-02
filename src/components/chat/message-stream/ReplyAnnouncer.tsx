import React from 'react'

type Props = {
  id: string | null
  text: string
}

// A fresh node per reply, so an identical reply is still announced
const ReplyAnnouncer = ({ id, text }: Props) => {
  return (
    <p aria-live="polite" className="sr-only">
      {id && <span key={id}>{text}</span>}
    </p>
  )
}

export default ReplyAnnouncer
