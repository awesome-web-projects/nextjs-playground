import type { Metadata } from 'next'
import Link from 'next/link'
import { AudioLines } from 'lucide-react'
import { Button } from '@/components/ui/button'
import './globals.css'

export const metadata: Metadata = {
    title: 'Reasonlearn | Research paper studio',
    description: 'Write LaTeX, organize shared BibTeX references, review citations and compare research drafts.',
    icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/reasonlearn.svg` },
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body>
                <header className="legacy-nav border-b border-border">
                    <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-5 px-6 py-5 text-sm">
                        <Link href="/" className="mr-auto flex items-center gap-2 text-xl font-bold tracking-tight">
                            <AudioLines className="text-primary" /> reasonlearn
                        </Link>
                        <Link href="/demo">Demo</Link>
                        <Link href="/blogs/reasonlearn-projects">Journal</Link>
                        <Button asChild variant="outline"><Link href="/login">Sign in</Link></Button>
                    </nav>
                </header>
                {children}
            </body>
        </html>
    )
}
