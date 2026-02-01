"use client"

import { useState } from "react"
import { useHabits } from "@/hooks/use-habits"
import { useGoals } from "@/hooks/use-goals"
import { motion, AnimatePresence } from "framer-motion"
import {
    Lightbulb, Trash2, TrendingUp, TrendingDown,
    Award, Target, Flame, Star, AlertCircle,
    Zap, Brain, BarChart3, Timer, Clock, Rocket
} from "lucide-react"
import { format, subDays, getDay, differenceInCalendarDays } from "date-fns"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CreateGoalDialog } from "@/components/dashboard/create-goal-dialog"
import * as Icons from "lucide-react"

const IconDisplay = ({ name, className }: { name: string, className?: string }) => {
    const Icon = (Icons as any)[name] || Icons.Activity
    return <Icon className={className} />
}

export default function InsightsPage() {
    const { habits, deleteHabit, isLoaded: habitsLoaded } = useHabits()
    const { goals, deleteGoal, isLoaded: goalsLoaded } = useGoals()
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
    const [showGoalDeleteConfirm, setShowGoalDeleteConfirm] = useState<string | null>(null)

    if (!habitsLoaded || !goalsLoaded) {
        return (
            <div className="p-4 md:p-8 space-y-4">
                <div className="skeleton h-8 w-32 rounded" />
                <div className="skeleton h-40 w-full rounded-xl" />
                <div className="skeleton h-32 w-full rounded-xl" />
            </div>
        )
    }

    // Calculate insights
    const habitInsights = habits.map(habit => {
        const last7Days = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'))
        const last30Days = Array.from({ length: 30 }, (_, i) => format(subDays(new Date(), i), 'yyyy-MM-dd'))

        const createdDateStr = habit.createdAt ? format(new Date(habit.createdAt), 'yyyy-MM-dd') : '2000-01-01'

        const completedLast7 = last7Days.filter(d => habit.completedDates.includes(d)).length

        const dayPerformance: Record<number, { completed: number, total: number }> = {}
        for (let i = 0; i < 7; i++) dayPerformance[i] = { completed: 0, total: 0 }

        let validDaysInLast30 = 0
        let completedLast30 = 0 // Initialize for trend calculation
        last30Days.forEach(dateStr => {
            const dayOfWeek = getDay(new Date(dateStr))
            const isTargetDay = habit.frequency === 'daily' || (habit.targetDays && habit.targetDays.includes(dayOfWeek))
            const existed = dateStr >= createdDateStr

            if (isTargetDay && existed) {
                validDaysInLast30++
                dayPerformance[dayOfWeek].total++
                if (habit.completedDates.includes(dateStr)) {
                    dayPerformance[dayOfWeek].completed++
                    completedLast30++ // Count completions for the last 30 days
                }
            }
        })

        const weeklyRate = validDaysInLast30 > 0 ? (completedLast7 / Math.min(validDaysInLast30, 7)) * 100 : 0
        const monthlyRate = validDaysInLast30 > 0 ? (completedLast30 / validDaysInLast30) * 100 : 0
        const trend = weeklyRate >= monthlyRate ? 'up' : 'down'

        let bestDay = 0
        let bestDayRate = 0
        Object.entries(dayPerformance).forEach(([day, data]) => {
            if (data.total > 0) {
                const rate = (data.completed / data.total) * 100
                if (rate >= bestDayRate) {
                    bestDayRate = rate
                    bestDay = parseInt(day)
                }
            }
        })

        return {
            ...habit,
            weeklyRate,
            trend,
            bestDay: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][bestDay]
        }
    })

    const topPerforming = [...habitInsights].sort((a, b) => b.weeklyRate - a.weeklyRate)
    const totalCompletions = habits.reduce((acc, h) => acc + h.completedDates.length, 0)
    const bestStreak = Math.max(...habits.map(h => h.streak), 0)

    const handleDelete = (id: string) => {
        deleteHabit(id)
        setShowDeleteConfirm(null)
    }

    const handleDeleteGoal = (id: string) => {
        deleteGoal(id)
        setShowGoalDeleteConfirm(null)
    }

    return (
        <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto">
            <motion.header
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between"
            >
                <div>
                    <h2 className="text-xl md:text-3xl font-bold text-white flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 md:w-6 md:h-6 text-amber-400" />
                        Command Center
                    </h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">Goal tracking & habit analysis</p>
                </div>
            </motion.header>

            {/* Strategic Objectives (Goals) */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Target className="w-4 h-4 text-cyan-400" />
                        Strategic Objectives
                    </h3>
                    <CreateGoalDialog />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                        {goals.length === 0 ? (
                            <div className="col-span-1 md:col-span-2 py-8 text-center glass-card border-dashed border-white/5">
                                <Rocket className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                                <p className="text-sm text-slate-400">No active missions</p>
                                <p className="text-xs text-slate-600 mt-1">Set a goal to start the countdown</p>
                            </div>
                        ) : (
                            goals.map((goal, idx) => {
                                const daysLeft = differenceInCalendarDays(new Date(goal.deadline), new Date())
                                const isUrgent = daysLeft < 14

                                return (
                                    <motion.div
                                        key={goal.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className={cn(
                                            "glass-card p-4 relative group overflow-hidden",
                                            isUrgent ? "border-red-500/30" : "border-white/10"
                                        )}
                                    >
                                        {/* Background Glow for Urgent */}
                                        {isUrgent && (
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-2xl -z-10" />
                                        )}

                                        <div className="flex justify-between items-start mb-3">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-white/5">
                                                        {goal.category}
                                                    </span>
                                                    {isUrgent && (
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-500 animate-pulse border border-red-500/20">
                                                            CRITICAL
                                                        </span>
                                                    )}
                                                </div>
                                                <h4 className="text-lg font-bold text-white leading-tight">{goal.title}</h4>
                                            </div>
                                            <div className="text-right">
                                                <div className={cn(
                                                    "text-3xl font-mono font-bold",
                                                    isUrgent ? "text-red-500" : "text-cyan-400"
                                                )}>
                                                    {daysLeft}
                                                </div>
                                                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Days Left</div>
                                            </div>
                                        </div>

                                        <p className="text-xs text-slate-400 line-clamp-2 mb-4">
                                            {goal.description || "No mission brief provided."}
                                        </p>

                                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                            <div className="flex items-center gap-2 text-[10px] text-slate-500">
                                                <Clock className="w-3 h-3" />
                                                Due {format(new Date(goal.deadline), 'MMM dd, yyyy')}
                                            </div>

                                            {showGoalDeleteConfirm === goal.id ? (
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => setShowGoalDeleteConfirm(null)} className="text-[10px] text-slate-500 hover:text-white transition-colors">Abort</button>
                                                    <button onClick={() => handleDeleteGoal(goal.id)} className="text-[10px] text-red-400 font-bold hover:underline">Confirm</button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setShowGoalDeleteConfirm(goal.id)}
                                                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-600 hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                )
                            })
                        )}
                    </AnimatePresence>
                </div>
            </section>

            {/* Habit Performance Analytics */}
            <section className="space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-amber-400" />
                    Performance Data
                </h3>

                <div className="glass-card p-4">
                    <div className="space-y-4">
                        {topPerforming.map((habit, idx) => (
                            <div key={habit.id} className="p-3 bg-slate-900/50 rounded-xl border border-white/5">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
                                            <IconDisplay name={habit.icon} className="w-4 h-4 text-slate-400" />
                                        </div>
                                        <div>
                                            <div className="text-sm font-semibold text-white">{habit.title}</div>
                                            <div className="text-[10px] text-slate-500">Best: {habit.bestDay}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className={cn(
                                            "text-lg font-bold font-mono",
                                            habit.weeklyRate >= 70 ? "text-emerald-400" :
                                                habit.weeklyRate >= 40 ? "text-amber-400" : "text-red-400"
                                        )}>
                                            {Math.round(habit.weeklyRate)}%
                                        </div>
                                    </div>
                                </div>
                                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${habit.weeklyRate}%` }}
                                        className={cn(
                                            "h-full",
                                            habit.weeklyRate >= 70 ? "bg-emerald-500" :
                                                habit.weeklyRate >= 40 ? "bg-amber-500" : "bg-red-500"
                                        )}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Habits Management */}
            <section className="space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Brain className="w-4 h-4 text-slate-400" />
                    Protocol Management
                </h3>
                <div className="space-y-2">
                    {habits.map(habit => (
                        <div key={habit.id} className="flex items-center justify-between p-3 glass-card border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500">
                                    <IconDisplay name={habit.icon} className="w-4 h-4" />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-white">{habit.title}</div>
                                    <div className="text-[10px] text-slate-500">{habit.category} • Streak: {habit.streak}</div>
                                </div>
                            </div>

                            {showDeleteConfirm === habit.id ? (
                                <div className="flex items-center gap-2">
                                    <button onClick={() => setShowDeleteConfirm(null)} className="text-[10px] text-slate-500">Abort</button>
                                    <button onClick={() => handleDelete(habit.id)} className="text-[10px] text-red-400 font-bold">Confirm</button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowDeleteConfirm(habit.id)}
                                    className="p-2 text-slate-600 hover:text-red-400 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
