"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BarChart2, Lightbulb, Settings, Sword, Calendar, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { UrgencyCountdown } from '@/components/dashboard/urgency-countdown'
import { getRank, getNextRank, getProgressToNextRank } from '@/lib/gamification'
import { useHabits } from '@/hooks/use-habits'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { Progress } from '@/components/ui/progress'
import * as Icons from 'lucide-react'

const items = [
    { title: "Daily View", url: "/", icon: Home },
    { title: "Analytics", url: "/analytics", icon: BarChart2 },
    { title: "Insights", url: "/calendar", icon: Lightbulb },
    { title: "Weekly Sheet", url: "/weekly-sheet", icon: Calendar },
    { title: "War Room", url: "/war-room", icon: Sword },
    { title: "Settings", url: "/settings", icon: Settings },
]

export function AppSidebar() {
    const pathname = usePathname()

    return (
        <>
            {/* Desktop Sidebar Only - Mobile uses bottom nav */}
            <div className="hidden md:flex h-screen w-72 flex-col fixed left-0 top-0 border-r border-border bg-card/50 backdrop-blur-xl z-40">
                <div className="p-8">
                    <div className="flex items-center justify-between">
                        <h1 className="text-3xl font-bold tracking-tight text-primary drop-shadow-sm">
                            Warrior Quest
                        </h1>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-muted-foreground tracking-wider uppercase font-semibold">Premium Tracker</p>
                        <OfflineBadge />
                    </div>
                </div>
                <NavContent pathname={pathname} />
                <div className="mt-auto mb-4 px-6 space-y-4">
                    <RankDisplay />
                    <UrgencyCountdown />
                </div>
            </div>
        </>
    )
}

function NavContent({ pathname }: { pathname: string }) {
    return (
        <nav className="flex flex-col gap-2 p-4">
            {items.map(item => {
                const isActive = pathname === item.url;
                return (
                    <Link
                        key={item.url}
                        href={item.url}
                        className="relative group block"
                    >
                        {isActive && (
                            <motion.div
                                layoutId="activeTab"
                                className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl border border-primary/30"
                                initial={false}
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                        )}
                        <span
                            className={cn(
                                "relative flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 z-10",
                                isActive
                                    ? "text-primary"
                                    : "text-muted-foreground hover:text-white group-hover:bg-white/5"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5 transition-colors", isActive ? "text-primary" : "text-zinc-500 group-hover:text-white")} />
                            <span className="font-semibold">{item.title}</span>
                        </span>
                    </Link>
                )
            })}
        </nav>
    )
}

function RankDisplay() {
    const { totalXP, perfectDayStreak, userName } = useHabits()
    const rank = getRank(totalXP)
    const nextRank = getNextRank(totalXP)
    const progress = getProgressToNextRank(totalXP)

    // Dynamic icon based on rank
    const IconComponent = (Icons as any)[rank.icon] || Icons.Shield

    return (
        <div className={cn("p-4 rounded-xl border bg-slate-900/50 backdrop-blur-sm", rank.neon, "border-white/10")}>
            <div className="flex items-center gap-3 mb-3">
                <div className={cn("p-2 rounded-lg bg-white/5", rank.color)}>
                    <IconComponent className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground truncate">{userName || 'Warrior'}</div>
                    <div className={cn("text-lg font-bold font-mono truncate", rank.color)}>{rank.title}</div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex justify-between text-[10px]">
                    <span className="text-slate-400">{totalXP.toLocaleString()} XP</span>
                    {nextRank && <span className="text-slate-500">{nextRank.title} @ {nextRank.minXP.toLocaleString()}</span>}
                </div>
                {nextRank && (
                    <Progress
                        value={progress}
                        className="h-1.5 bg-slate-800"
                        indicatorClassName={cn("transition-all", rank.color.replace('text-', 'bg-'))}
                    />
                )}

                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[10px] text-slate-500">Perfect Day Streak</span>
                    <span className="text-sm font-bold text-orange-400">{perfectDayStreak} 🔥</span>
                </div>
            </div>
        </div>
    )
}
function OfflineBadge() {
    const isOnline = useOnlineStatus()
    if (isOnline) return null

    return (
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-500 animate-pulse">
            <WifiOff className="w-3 h-3" />
            <span className="text-[9px] font-black uppercase tracking-tighter">Offline</span>
        </div>
    )
}
