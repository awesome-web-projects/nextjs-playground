import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
    return (
        <main className="min-h-screen bg-background text-foreground">
            <div className="relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
                    <div className="absolute left-0 top-20 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
                </div>
                <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-16">
                    <div className="w-full max-w-md rounded-2xl border border-border bg-card/70 p-8 shadow-2xl shadow-slate-950/40">
                        <div className="mb-6 space-y-2">
                            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                                Welcome back
                            </p>
                            <h1 className="text-3xl font-semibold text-white">
                                Sign in to reasonlearn
                            </h1>
                            <p className="text-sm text-slate-300">
                                Access your research packs, dashboards, and
                                ongoing projects.
                            </p>
                        </div>
                        <fieldset className="space-y-4">
                            <label className="block text-sm text-slate-300">
                                Email
                                <Input
                                    disabled
                                    type="email"
                                    placeholder="you@reasonlearn.ai"
                                    className="mt-2"
                                />
                            </label>
                            <label className="block text-sm text-slate-300">
                                Password
                                <Input
                                    disabled
                                    type="password"
                                    placeholder="Your password"
                                    className="mt-2"
                                />
                            </label>
                            <p className="text-xs text-muted-foreground">
                                Preview only. Sign-in is unavailable in this demo.
                            </p>
                            <Button asChild className="w-full">
                                <Link href="/dashboard">Preview dashboard</Link>
                            </Button>
                        </fieldset>
                        <div className="mt-6 rounded-2xl border border-border bg-background/60 p-4 text-xs text-muted-foreground">
                            New here?{' '}
                            <Link
                                href="/"
                                className="text-primary hover:text-cyan-100"
                            >
                                Explore reasonlearn
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    )
}
