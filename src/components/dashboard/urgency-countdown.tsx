"use client"

import { useState, useEffect } from "react"
import { differenceInCalendarDays, format } from "date-fns"
import { Timer, AlertTriangle, Target } from "lucide-react"
import { cn } from "@/lib/utils"
import { useGoals } from "@/hooks/use-goals"

interface UrgencyCountdownProps {
    compact?: boolean
}

export function UrgencyCountdown({ compact }: UrgencyCountdownProps) {
    const { goals, isLoaded } = useGoals()
    const [mostUrgentGoal, setMostUrgentGoal] = useState<any>(null)

    useEffect(() => {
        if (!isLoaded || goals.length === 0) {
            setMostUrgentGoal(null)
            return
        }

        // Find goal with the closest deadline
        const sorted = [...goals].sort((a, b) =>
            new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        )

        const nextGoal = sorted[0]
        const daysLeft = differenceInCalendarDays(new Date(nextGoal.deadline), new Date())

        setMostUrgentGoal({
            ...nextGoal,
            daysLeft: daysLeft > 0 ? daysLeft : 0
        })
    }, [goals, isLoaded])

    if (!isLoaded || !mostUrgentGoal) return null

    const isUrgent = mostUrgentGoal.daysLeft < 14

    // Compact version for mobile header
    if (compact) {
        return (
            <div className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/5",
                isUrgent ? "bg-red-500/10 border-red-500/20" : "bg-cyan-500/5"
            )}>
                <div className="flex flex-col items-end">
                    <span className="text-[8px] text-slate-500 uppercase tracking-tighter leading-none mb-0.5">Next Mission</span>
                    <span className={cn(
                        "text-xs font-bold truncate max-w-[80px] leading-none",
                        isUrgent ? "text-red-400" : "text-white"
                    )}>
                        {mostUrgentGoal.title}
                    </span>
                </div>
                <div className={cn(
                    "text-lg font-mono font-bold leading-none ml-1",
                    isUrgent ? "text-red-500" : "text-cyan-400"
                )}>
                    {mostUrgentGoal.daysLeft}
                </div>
            </div>
        )
    }

    // Full version for desktop sidebar
    return (
        <div className={cn(
            "mx-4 mb-4 p-4 rounded-xl border relative overflow-hidden",
            isUrgent ? "bg-red-500/10 border-red-500/30" : "bg-slate-900/50 border-white/10"
        )}>
            <div className={cn(
                "flex items-center justify-between mb-3",
                isUrgent ? "text-red-400" : "text-slate-400"
            )}>
                <div className="flex items-center gap-2">
                    {isUrgent ? <AlertTriangle className="w-4 h-4 animate-pulse" /> : <Target className="w-4 h-4" />}
                    <span className="text-[10px] font-bold uppercase tracking-widest">Active Mission</span>
                </div>
                <Timer className="w-3.5 h-3.5 opacity-50" />
            </div>

            <div className="space-y-1 mb-4">
                <h4 className="text-sm font-bold text-white leading-tight truncate">{mostUrgentGoal.title}</h4>
                <p className="text-[10px] text-slate-500">Target: {format(new Date(mostUrgentGoal.deadline), 'MMM dd')}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/5 rounded-lg p-2 text-center">
                    <div className={cn(
                        "text-xl font-mono font-bold",
                        isUrgent ? "text-red-500" : "text-cyan-400"
                    )}>
                        {mostUrgentGoal.daysLeft}
                    </div>
                    <div className="text-[8px] uppercase text-slate-600">Days Left</div>
                </div>
                <div className="bg-white/5 rounded-lg p-2 text-center flex flex-col justify-center">
                    <div className="text-[9px] text-slate-400 font-medium leading-tight">
                        {isUrgent ? "Maintain Course" : "On Schedule"}
                    </div>
                </div>
            </div>
        </div>
    )
}
