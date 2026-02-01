"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BarChart2, Lightbulb, Settings, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'
import { UrgencyCountdown } from '@/components/dashboard/urgency-countdown'
import { useHabits } from '@/hooks/use-habits'
import { useOnlineStatus } from '@/hooks/use-online-status'
import { WifiOff } from 'lucide-react'

const navItems = [
    { title: "Home", url: "/", icon: Home },
    { title: "Analytics", url: "/analytics", icon: BarChart2 },
    { title: "Insights", url: "/calendar", icon: Lightbulb },
    { title: "Week", url: "/weekly-sheet", icon: Calendar },
    { title: "Settings", url: "/settings", icon: Settings },
]

export function MobileBottomNav() {
    const pathname = usePathname()

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-xl border-t border-white/10 safe-area-bottom">
            <div className="flex items-center justify-around h-16 px-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.url
                    return (
                        <Link
                            key={item.url}
                            href={item.url}
                            className="relative flex flex-col items-center justify-center flex-1 h-full"
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="mobileActiveTab"
                                    className="absolute -top-0.5 w-12 h-1 bg-primary rounded-full shadow-[0_0_10px_hsla(var(--primary),0.5)]"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                                />
                            )}
                            <motion.div
                                className={cn(
                                    "flex flex-col items-center gap-1 transition-colors",
                                    isActive ? "text-primary" : "text-slate-500"
                                )}
                                whileTap={{ scale: 0.9 }}
                            >
                                <item.icon className={cn(
                                    "w-5 h-5 transition-all duration-200",
                                    isActive && "drop-shadow-[0_0_8px_hsla(var(--primary),0.5)]"
                                )} />
                                <span className={cn(
                                    "text-[10px] font-medium transition-all duration-200",
                                    isActive ? "text-primary" : "text-slate-500"
                                )}>
                                    {item.title}
                                </span>
                            </motion.div>
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}

export function MobileHeader() {
    const pathname = usePathname()
    const { userName } = useHabits()
    const isOnline = useOnlineStatus()

    const getTitle = () => {
        switch (pathname) {
            case '/': return 'Command'
            case '/analytics': return 'Analytics'
            case '/calendar': return 'Insights'
            case '/war-room': return 'War Room'
            case '/settings': return 'Settings'
            case '/weekly-sheet': return 'Weekly'
            default: return 'Warrior Quest'
        }
    }

    // Show timer on dashboard only to save space
    const showTimer = pathname === '/'

    return (
        <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-white/10 safe-area-top">
            <div className="flex items-center justify-between h-14 px-4">
                <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20 flex-shrink-0">
                        <span className="text-white font-bold text-sm">W</span>
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-lg font-bold text-white truncate leading-none">{getTitle()}</h1>
                        {!isOnline && (
                            <span className="text-[9px] font-black text-rose-500 uppercase flex items-center gap-1 mt-0.5">
                                <WifiOff className="w-2.5 h-2.5" /> Offline Mode
                            </span>
                        )}
                    </div>
                </div>
                {showTimer && <UrgencyCountdown compact />}
            </div>
        </header>
    )
}
