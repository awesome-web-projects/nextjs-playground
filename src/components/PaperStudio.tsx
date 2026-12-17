'use client'

import { useEffect, useRef } from 'react'
import { page } from '@/studio/design.js'
import { mount } from '@/studio/studio.js'
import '@/studio/site.css'

export default function PaperStudio({ studioOnly = false }) {
    const host = useRef<HTMLDivElement>(null)
    useEffect(() => {
        if (host.current) return mount(host.current)
    }, [studioOnly])

    // Only the static design template goes into the server-rendered shell.
    return <div ref={host} dangerouslySetInnerHTML={{ __html: page(studioOnly) }} />
}
