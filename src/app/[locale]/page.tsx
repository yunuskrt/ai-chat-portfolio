import React from 'react'
import ThemeToggle from '@/components/workspace/ThemeToggle'

type Props = {}

const Home = ({}: Props) => {
  return (
    <main className="p-5">
      <ThemeToggle />
    </main>
  )
}

export default Home
