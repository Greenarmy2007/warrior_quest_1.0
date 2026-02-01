"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useHabits } from "@/hooks/use-habits"
import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip, Cell } from "recharts"
import { subDays, format, eachDayOfInterval, startOfYear, endOfYear, getDay } from "date-fns"
import { motion } from "framer-motion"
import { TrendingUp, Calendar } from "lucide-react"

export default function AnalyticsPage() {
    const { habits, isLoaded } = useHabits()

    if (!isLoaded) {
        return (
            <div className="p-4 md:p-8 space-y-4">
                <div className="skeleton h-8 w-32 rounded" />
                <div className="skeleton h-[200px] w-full rounded-xl" />
                <div className="skeleton h-[150px] w-full rounded-xl" />
            </div>
        )
    }

    // 1. Calculate Last 30 Days Completion (Trend Chart)
    const today = new Date()
    const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = subDays(today, 29 - i)
        return format(date, 'yyyy-MM-dd')
    })

    const trendData = last30Days.map(dateStr => {
        const dayOfWeek = getDay(new Date(dateStr))

        const habitsForDay = habits.filter(h => {
            const isTargetDay = h.frequency === 'daily' || (h.frequency === 'custom' && h.targetDays.includes(dayOfWeek))
            const createdDateStr = h.createdAt ? format(new Date(h.createdAt), 'yyyy-MM-dd') : '2000-01-01'
            return isTargetDay && dateStr >= createdDateStr
        })

        const total = habitsForDay.length
        if (total === 0) return { date: format(new Date(dateStr), 'dd'), percentage: 0 }

        const completed = habitsForDay.filter(h => h.completedDates.includes(dateStr)).length

        return {
            date: format(new Date(dateStr), 'dd'),
            percentage: Math.round((completed / total) * 100)
        }
    })

    // 2. Heatmap Logic (GitHub Style)
    const yearStart = startOfYear(today)
    const yearEnd = endOfYear(today)
    const yearDays = eachDayOfInterval({ start: yearStart, end: yearEnd })

    const heatmapData = yearDays.map(date => {
        const dateStr = format(date, 'yyyy-MM-dd')
        const dayOfWeek = getDay(date)

        const habitsForDay = habits.filter(h => {
            const isTargetDay = h.frequency === 'daily' || (h.frequency === 'custom' && h.targetDays.includes(dayOfWeek))
            const createdDateStr = h.createdAt ? format(new Date(h.createdAt), 'yyyy-MM-dd') : '2000-01-01'
            return isTargetDay && dateStr >= createdDateStr
        })

        const total = habitsForDay.length
        const completed = habits.filter(h => h.completedDates.includes(dateStr)).length

        let intensity = 0
        if (total > 0) {
            const ratio = completed / total
            if (ratio === 1) intensity = 4
            else if (ratio > 0.75) intensity = 3
            else if (ratio > 0.5) intensity = 2
            else if (ratio > 0.25) intensity = 1
        }

        return {
            date: dateStr,
            intensity
        }
    })

    const getColor = (intensity: number) => {
        switch (intensity) {
            case 0: return 'bg-slate-800/50'
            case 1: return 'bg-cyan-500/20'
            case 2: return 'bg-cyan-500/40'
            case 3: return 'bg-cyan-500/70'
            case 4: return 'bg-cyan-500'
            default: return 'bg-slate-800/50'
        }
    }


    return (
        <div className="p-4 md:p-8 space-y-5 max-w-7xl mx-auto">
            <motion.header
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h2 className="text-xl md:text-3xl font-bold text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 md:w-6 md:h-6 text-cyan-400" />
                    Analytics
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Performance metrics and trends</p>
            </motion.header>

            {/* 30-Day Performance Chart */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-4"
            >
                <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">30-Day Efficiency</h3>
                <div className="h-[140px] md:h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={trendData}>
                            <XAxis
                                dataKey="date"
                                stroke="#64748b"
                                fontSize={8}
                                tickLine={false}
                                axisLine={false}
                                interval={4}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="percentage" radius={[2, 2, 0, 0]}>
                                {trendData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.percentage === 100 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Yearly Heatmap */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-4"
            >
                <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    Yearly Overview
                </h3>
                <div className="overflow-x-auto -mx-2 px-2">
                    <div className="flex flex-wrap gap-[2px] min-w-[700px]">
                        {heatmapData.map((day) => (
                            <div
                                key={day.date}
                                title={`${day.date}: Level ${day.intensity}`}
                                className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-sm ${getColor(day.intensity)} hover:ring-1 ring-cyan-400/30 transition-all cursor-pointer`}
                            />
                        ))}
                    </div>
                </div>
                <div className="flex items-center gap-1.5 mt-4 text-[10px] text-muted-foreground">
                    <span>Less</span>
                    <div className="w-2.5 h-2.5 rounded-sm bg-slate-800/50" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-cyan-500/20" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-cyan-500/40" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-cyan-500/70" />
                    <div className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
                    <span>More</span>
                </div>
            </motion.div>
        </div>
    )
}
