"use client"

import { useHabits } from "@/hooks/use-habits"
import { motion, AnimatePresence } from "framer-motion"
import { Flame, CheckCircle2, TrendingUp, Plus, Trophy, Activity, Sparkles, Zap, ShieldAlert, Quote, Calendar } from "lucide-react"
import { format, subDays } from "date-fns"
import { CreateHabitDialog } from "@/components/dashboard/create-habit-dialog"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import * as Icons from "lucide-react"
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { getRandomQuote } from "@/lib/quotes"
import { getRank, getNextRank, getProgressToNextRank } from "@/lib/gamification"
import { useState, useEffect, useMemo } from "react"

const IconDisplay = ({ name, className }: { name: string, className?: string }) => {
    const Icon = (Icons as any)[name] || Icons.Activity
    return <Icon className={className} />
}

export function DashboardClient() {
    const { habits, toggleHabit, isLoaded, totalXP, perfectDayStreak, maxStreak, todayStats, getHabitsForDay, theme, showVictory, clearVictory } = useHabits()

    const themeColors = {
        cyan: '#22d3ee',
        crimson: '#e11d48',
        emerald: '#10b981',
        amber: '#f59e0b',
        slate: '#94a3b8'
    }
    const primaryColor = themeColors[theme as keyof typeof themeColors] || themeColors.cyan

    const [quote, setQuote] = useState<{ text: string, author: string } | null>(null)
    const today = format(new Date(), 'yyyy-MM-dd')

    useEffect(() => {
        setQuote(getRandomQuote())
    }, [])

    const yesterdayStr = format(subDays(new Date(), 1), 'yyyy-MM-dd')

    // Get today's habits
    const dailyHabits = useMemo(() => getHabitsForDay(today, habits), [today, habits, getHabitsForDay])

    const dailyProgress = todayStats.total === 0 ? 0 : (todayStats.completed / todayStats.total) * 100

    // Rank info
    const currentRank = getRank(totalXP)
    const nextRank = getNextRank(totalXP)
    const rankProgress = getProgressToNextRank(totalXP)

    // Recovery mode check
    const recoveryMode = dailyHabits.some(h => !h.completedDates.includes(yesterdayStr)) && perfectDayStreak === 0

    // Weekly Data Calculation
    const weeklyData = useMemo(() => {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = subDays(new Date(), 6 - i)
            return format(d, 'yyyy-MM-dd')
        })

        return last7Days.map(date => {
            const dayHabits = getHabitsForDay(date, habits)
            const essentialHabits = dayHabits.filter(h => (h.type || 'essential') === 'essential')
            const completedCount = dayHabits.filter(h => h.completedDates.includes(date)).length
            const essentialCompletedCount = essentialHabits.filter(h => h.completedDates.includes(date)).length
            const totalCount = dayHabits.length

            return {
                day: format(new Date(date), 'EEE'),
                efficiency: totalCount > 0 ? (completedCount / totalCount) * 100 : 0,
                isPerfect: essentialHabits.length > 0 && essentialCompletedCount === essentialHabits.length
            }
        })
    }, [habits, getHabitsForDay])

    if (!isLoaded) {
        return (
            <div className="p-6 space-y-4">
                <div className="skeleton h-24 w-full rounded-xl" />
                <div className="flex gap-3 overflow-hidden">
                    <div className="skeleton h-32 w-40 rounded-2xl flex-shrink-0" />
                    <div className="skeleton h-32 w-32 rounded-2xl flex-shrink-0" />
                    <div className="skeleton h-32 w-32 rounded-2xl flex-shrink-0" />
                </div>
                <div className="skeleton h-40 w-full rounded-xl" />
            </div>
        )
    }

    return (
        <div className="relative">
            <AnimatePresence>
                {showVictory && (
                    <VictoryOverlay
                        streak={perfectDayStreak}
                        onClose={clearVictory}
                        primaryColor={primaryColor}
                    />
                )}
            </AnimatePresence>

            <div className="p-4 md:p-8 space-y-7 max-w-5xl mx-auto pb-24 md:pb-8">
                {/* Header / Stats Summary */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
                    <div className="relative max-w-2xl px-2">
                        <div className="absolute -left-2 top-0 bottom-0 w-[3px] bg-gradient-to-b from-primary via-primary/50 to-transparent rounded-full shadow-[0_0_15px_hsla(var(--primary),0.3)]" />
                        <div className="space-y-4 pl-6">
                            <motion.p
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-xl md:text-3xl font-bold text-white leading-[1.15] tracking-tight relative"
                            >
                                <Quote className="absolute -left-10 -top-6 w-12 h-12 text-primary/5 -z-10 rotate-12" />
                                {quote?.text}
                            </motion.p>
                            <div className="flex items-center gap-3">
                                <div className="h-[2px] w-6 bg-primary/30" />
                                <p className="text-primary text-[10px] md:text-xs font-black uppercase tracking-[0.4em] opacity-90">
                                    {quote?.author}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:flex flex-shrink-0">
                        <div className="glass-card px-6 py-5 flex flex-col items-center justify-center min-w-[130px] relative overflow-hidden group">
                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="text-3xl font-black text-white group-hover:text-primary transition-colors">{perfectDayStreak}</div>
                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest flex items-center gap-1.5 mt-1">
                                Current Streak <Flame className="w-3.5 h-3.5 text-orange-500" />
                            </div>
                            {maxStreak > perfectDayStreak && (
                                <div className="absolute top-1 right-2 text-[8px] font-black text-primary/40 uppercase">Best: {maxStreak}</div>
                            )}
                        </div>
                        <div className="glass-card px-6 py-5 flex flex-col items-center justify-center min-w-[130px] relative overflow-hidden group border-primary/20">
                            <div className="absolute inset-0 bg-primary/5" />
                            <div className="text-3xl font-black text-primary">{Math.round(rankProgress)}%</div>
                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Next Rank</div>
                        </div>
                    </div>
                </div>

                {/* Performance High-level */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Daily Progress */}
                    <div className="glass-card p-6 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-primary" />
                                    Today&apos;s Efficiency
                                </h3>
                                <span className="text-xs font-mono text-primary font-bold">{todayStats.completed}/{todayStats.total}</span>
                            </div>
                            <div className="relative h-2.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${dailyProgress}%` }}
                                    className="absolute top-0 left-0 h-full bg-primary"
                                />
                            </div>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed mt-4">
                            {todayStats.isPerfect
                                ? "CRITICAL EFFICIENCY ACHIEVED. ALL SYSTEMS NOMINAL."
                                : `MAINTAIN DISCIPLINE. ${todayStats.total - todayStats.completed} PROTOCOLS REMAINING.`}
                        </p>
                    </div>

                    {/* Rank Progress Card */}
                    <div className="glass-card p-6 md:col-span-1 flex flex-col justify-between border-primary/10">
                        <div className="flex items-center gap-4">
                            <div className={cn("p-3 rounded-2xl bg-slate-900 border border-white/5", currentRank.color, "shadow-lg")}>
                                <IconDisplay name={currentRank.icon} className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Current Status</div>
                                <div className={cn("text-xl font-black italic uppercase tracking-tighter", currentRank.color)}>{currentRank.title}</div>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between text-[10px]">
                            <span className="text-slate-400">{totalXP.toLocaleString()} XP EARNED</span>
                            <div className="flex items-center gap-1.5 text-primary font-bold">
                                NEXT: {nextRank?.title}
                            </div>
                        </div>
                    </div>

                    {/* Tactical Status */}
                    <div className="glass-card p-6 md:col-span-1 flex flex-col justify-center gap-3">
                        {recoveryMode ? (
                            <div className="flex items-center gap-3 text-rose-400">
                                <ShieldAlert className="w-8 h-8 flex-shrink-0 animate-pulse" />
                                <div>
                                    <h4 className="text-sm font-bold uppercase">Recovery Mode Active</h4>
                                    <p className="text-[10px] opacity-70">Complete today&apos;s protocols to re-stabilize.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3 text-emerald-400">
                                <Trophy className="w-8 h-8 flex-shrink-0 shadow-emerald-500/20" />
                                <div>
                                    <h4 className="text-sm font-bold uppercase">Status: Prime</h4>
                                    <p className="text-[10px] opacity-70">Momentum is high. Stay lethal.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* All Done Celebration */}
                {todayStats.isPerfect && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-4 flex items-center gap-3 bg-gradient-to-r from-emerald-500/10 to-primary/10 border-emerald-500/30 glow-success"
                    >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-primary flex items-center justify-center">
                            <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <div className="font-semibold text-emerald-100 text-sm">Perfect Day Achieved! 🔥</div>
                            <div className="text-[11px] text-slate-400">
                                Streak: {perfectDayStreak} days • Bonus XP earned!
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Performance Wave Graph */}
                <div className="glass-card p-6 border-white/5">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-6 flex items-center gap-2">
                        <TrendingUp className="w-3.5 h-3.5 text-primary" />
                        7-Day Performance Wave
                    </h3>
                    <div className="h-[120px] md:h-[180px] -mx-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyData}>
                                <defs>
                                    <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3} />
                                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="day"
                                    stroke="#475569"
                                    fontSize={10}
                                    tickLine={false}
                                    axisLine={false}
                                    padding={{ left: 10, right: 10 }}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc', borderRadius: '12px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.1)' }}
                                    cursor={{ stroke: primaryColor, strokeWidth: 1, strokeDasharray: '4 4' }}
                                    formatter={(value: number) => [`${Math.round(value)}%`, 'Efficiency']}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="efficiency"
                                    stroke={primaryColor}
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorEff)"
                                    animationDuration={1500}
                                    dot={{ fill: primaryColor, strokeWidth: 2, r: 4, fillOpacity: 1 }}
                                    activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex justify-between items-center mt-2 px-1">
                        <div className="text-[9px] text-slate-500 flex items-center gap-1.5">
                            <div className={cn("w-2 h-2 rounded-full", theme === 'cyan' ? 'bg-cyan-500' : 'bg-primary')} style={{ backgroundColor: primaryColor }} />
                            Live Performance Arc
                        </div>
                    </div>
                </div>

                {/* Battle Log: 30-Day Heatmap */}
                <BattleLog habits={habits} getHabitsForDay={getHabitsForDay} theme={theme} />

                {/* Habits List */}
                <div className="space-y-3 pt-6">
                    <div className="flex justify-between items-center">
                        <h3 className="text-base font-bold text-white uppercase tracking-tight">Today&apos;s Protocol</h3>
                        <div className="hidden md:block">
                            <CreateHabitDialog />
                        </div>
                    </div>

                    <div className="space-y-2.5">
                        <AnimatePresence>
                            {dailyHabits.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="py-10 text-center text-muted-foreground border border-dashed border-white/10 rounded-xl"
                                >
                                    <Plus className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                                    <p className="text-sm">No protocols active for today</p>
                                    <p className="text-xs text-slate-600 mt-1">Tap + to initiate new orders</p>
                                </motion.div>
                            ) : dailyHabits.map((habit, idx) => {
                                const isDone = habit.completedDates.includes(today)

                                return (
                                    <motion.div
                                        key={habit.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={cn(
                                            "mobile-list-item cursor-pointer no-select transition-all duration-300",
                                            isDone ? "bg-primary/20 border-primary/40 shadow-[0_0_15px_hsla(var(--primary),0.1)]" : "bg-slate-900/50"
                                        )}
                                        onClick={() => toggleHabit(habit.id, today)}
                                    >
                                        {/* Icon */}
                                        <div className={cn(
                                            "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300",
                                            isDone ? "bg-primary text-white shadow-[0_0_15px_hsla(var(--primary),0.5)]" : "bg-slate-800 text-slate-500"
                                        )}>
                                            <IconDisplay name={habit.icon || 'Circle'} className="w-5 h-5" />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h4 className={cn(
                                                    "font-bold text-sm transition-colors truncate tracking-tight",
                                                    isDone ? "text-white" : "text-slate-200"
                                                )}>
                                                    {habit.title}
                                                </h4>
                                                {habit.type === 'bonus' && (
                                                    <span className="px-1.5 py-0.5 rounded text-[8px] font-black bg-primary/20 text-primary border border-primary/30 uppercase tracking-widest flex-shrink-0">
                                                        Bonus
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-0.5 opacity-60">
                                                <span className="text-[10px] uppercase font-bold tracking-wider">{habit.category}</span>
                                                {isDone && (
                                                    <>
                                                        <span className="text-[10px]">•</span>
                                                        <span className="text-[10px] text-primary">SECURED</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Checkbox */}
                                        <div className={cn(
                                            "w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300",
                                            isDone
                                                ? "border-primary bg-primary text-white shadow-[0_0_10px_hsla(var(--primary),0.3)]"
                                                : "border-slate-700 bg-slate-800/50"
                                        )}>
                                            {isDone && <CheckCircle2 className="w-4 h-4" />}
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Mobile Floating Action Button */}
                <div className="md:hidden">
                    <CreateHabitDialog isMobile />
                </div>
            </div>
        </div>
    )
}

function BattleLog({ habits, getHabitsForDay, theme }: { habits: any[], getHabitsForDay: any, theme: string }) {
    const last30Days = useMemo(() => {
        return Array.from({ length: 30 }, (_, i) => {
            const d = subDays(new Date(), 29 - i)
            const dateStr = format(d, 'yyyy-MM-dd')
            const dayHabits = getHabitsForDay(dateStr, habits)
            const essential = dayHabits.filter((h: any) => (h.type || 'essential') === 'essential')
            const completed = essential.filter((h: any) => h.completedDates.includes(dateStr)).length

            let status: 'empty' | 'partial' | 'perfect' = 'empty'
            if (essential.length > 0) {
                if (completed === essential.length) status = 'perfect'
                else if (completed > 0) status = 'partial'
            }

            return { dateStr, status, day: format(d, 'd') }
        })
    }, [habits, getHabitsForDay])

    return (
        <div className="glass-card p-6 border-white/5">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-5 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                Battle Log: 30-Day Discipline
            </h3>
            <div className="flex flex-wrap gap-2 md:gap-3">
                {last30Days.map((day, i) => {
                    const statusClass = day.status === 'empty' ? 'heatmap-cell-empty' :
                        day.status === 'partial' ? 'heatmap-cell-partial' :
                            'heatmap-cell-perfect';
                    return (
                        <div
                            key={day.dateStr}
                            className={cn("heatmap-cell", statusClass)}
                            title={`${day.dateStr}: ${day.status}`}
                        />
                    );
                })}
            </div>
            <div className="mt-4 flex items-center gap-4 text-[9px] text-slate-500 uppercase font-bold tracking-widest">
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 heatmap-cell-empty rounded-sm" /> Incomplete</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 heatmap-cell-partial rounded-sm" /> Partial</div>
                <div className="flex items-center gap-1.5"><div className="w-2 h-2 heatmap-cell-perfect rounded-sm" /> Perfect Day</div>
            </div>
        </div>
    )
}

function VictoryOverlay({ streak, onClose, primaryColor }: { streak: number, onClose: () => void, primaryColor: string }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-2xl p-6"
            onClick={onClose}
        >
            <div className="text-center space-y-8 relative max-w-lg w-full">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", damping: 12 }}
                    className="relative"
                >
                    <Trophy className="w-32 h-32 mx-auto text-primary animate-victory-glitch" />
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full -z-10 animate-pulse" />
                </motion.div>

                <div className="space-y-4">
                    <motion.h2
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter text-white"
                    >
                        Mission Accomplished
                    </motion.h2>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-primary font-black tracking-[0.4em] uppercase text-sm md:text-base"
                    >
                        Protocols Secured • Day {streak} Streak
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="pt-10"
                >
                    <button
                        className="px-8 py-4 bg-primary text-white font-black uppercase tracking-[0.2em] rounded-full text-xs animate-pulse-glow shadow-[0_0_30px_hsla(var(--primary),0.5)] hover:scale-105 transition-transform"
                        onClick={onClose}
                    >
                        Continue Campaign
                    </button>
                </motion.div>
            </div>
        </motion.div>
    )
}
