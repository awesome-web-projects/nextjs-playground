// A family of phase-shifted waves, rendered once on the server.
export function Signal() {
    return (
        <svg viewBox="0 0 600 480" aria-hidden="true" className="signal">
            <defs>
                <linearGradient id="spectrum" x2="100%" y2="30%">
                    <stop stopColor="#00ddff" />
                    <stop offset=".52" stopColor="#59faff" />
                    <stop offset="1" stopColor="#49ff95" />
                </linearGradient>
                <linearGradient id="fade">
                    <stop stopOpacity="0" stopColor="white" />
                    <stop offset=".14" stopColor="white" />
                    <stop offset=".86" stopColor="white" />
                    <stop offset="1" stopOpacity="0" stopColor="white" />
                </linearGradient>
                <mask id="edges"><rect width="600" height="480" fill="url(#fade)" /></mask>
                <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" fill="#25605c" />
                </pattern>
            </defs>
            <g mask="url(#edges)">
                <rect width="600" height="480" fill="url(#dots)" />
                <g fill="none" stroke="url(#spectrum)">
                    {Array.from({ length: 64 }, (_, i) => {
                        const t = i / 63
                        const points = Array.from({ length: 121 }, (_, step) => {
                            const x = step * 5
                            const envelope = Math.sin(Math.PI * step / 120)
                            const phase = x / 75 + t * 3.6
                            const y = 240 + envelope * (152 * Math.sin(phase) + 62 * Math.cos(2 * phase - t * 5))
                            return `${x},${y.toFixed(1)}`
                        })
                        return <polyline key={i} opacity={0.4 + t * 0.55} points={points.join(' ')} />
                    })}
                </g>
            </g>
        </svg>
    )
}
