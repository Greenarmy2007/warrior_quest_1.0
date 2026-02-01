"use client"

import { useHabits } from "@/hooks/use-habits"
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from "date-fns"
import { CheckCircle2, Circle, Calendar } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export default function WeeklySheetPage() {
    const { habits, toggleHabit, isLoaded } = useHabits()

    if (!isLoaded) {
        return (
            <div className="p-4 md:p-8 space-y-4">
                <div className="skeleton h-8 w-40 rounded" />
                <div className="skeleton h-[400px] w-full rounded-xl" />
            </div>
        )
    }

    const today = new Date()
    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 })
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

    return (
        <div className="p-4 md:p-8 space-y-5 max-w-[1600px] mx-auto">
            <motion.header
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h2 className="text-xl md:text-3xl font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 md:w-6 md:h-6 text-cyan-400" />
                    Weekly Sheet
                </h2>
                <p className="text-xs md:text-sm text-slate-400 mt-1">Your weekly overview</p>
            </motion.header>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {habits.map((habit, idx) => {
                    const datesInWeek = weekDays.map(d => format(d, 'yyyy-MM-dd'))
                    const completedInWeek = datesInWeek.filter(d => habit.completedDates.includes(d)).length
                    const percentage = Math.round((completedInWeek / 7) * 100)

                    return (
                        <motion.div
                            key={habit.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="glass-card p-4"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h4 className="font-semibold text-white text-sm">{habit.title}</h4>
                                    <p className="text-[10px] text-slate-500">{habit.category}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-cyan-400">{percentage}%</div>
                                    <div className="text-[10px] text-slate-500">{completedInWeek}/7</div>
                                </div>
                            </div>

                            {/* Week Days */}
                            <div className="flex justify-between gap-1">
                                {weekDays.map(day => {
                                    const dateStr = format(day, 'yyyy-MM-dd')
                                    const isDone = habit.completedDates.includes(dateStr)
                                    const isToday = isSameDay(day, today)

                                    return (
                                        <button
                                            key={dateStr}
                                            onClick={() => toggleHabit(habit.id, dateStr)}
                                            className={cn(
                                                "flex-1 py-2 rounded-lg flex flex-col items-center gap-1 transition-colors",
                                                isDone
                                                    ? "bg-cyan-500/20"
                                                    : "bg-slate-800/50",
                                                isToday && "ring-1 ring-cyan-500/50"
                                            )}
                                        >
                                            <span className="text-[10px] text-slate-500">{format(day, 'EEE')}</span>
                                            {isDone ? (
                                                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                                            ) : (
                                                <Circle className={cn(
                                                    "w-4 h-4",
                                                    isToday ? "text-cyan-500/50" : "text-slate-600"
                                                )} />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block rounded-xl border border-white/10 overflow-hidden bg-slate-900/50 backdrop-blur-sm">
                <table className="w-full">
                    <thead className="bg-slate-800/50">
                        <tr className="border-b border-white/10">
                            <th className="text-left p-4 text-sm font-semibold text-white w-[300px]">Habit</th>
                            {weekDays.map(day => (
                                <th key={day.toISOString()} className={cn(
                                    "text-center p-4 text-sm",
                                    isSameDay(day, today) ? 'text-cyan-400 font-bold' : 'text-slate-400'
                                )}>
                                    <div>{format(day, 'EEE')}</div>
                                    <div className="text-xs font-normal opacity-50">{format(day, 'd MMM')}</div>
                                </th>
                            ))}
                            <th className="text-right p-4 text-sm font-semibold text-white">Rate</th>
                        </tr>
                    </thead>
                    <tbody>
                        {habits.map(habit => {
                            const datesInWeek = weekDays.map(d => format(d, 'yyyy-MM-dd'))
                            const completedInWeek = datesInWeek.filter(d => habit.completedDates.includes(d)).length
                            const percentage = Math.round((completedInWeek / 7) * 100)

                            return (
                                <tr key={habit.id} className="border-b border-white/5 hover:bg-slate-800/30 transition-colors">
                                    <td className="p-4">
                                        <div className="font-medium text-white text-sm">{habit.title}</div>
                                        <div className="text-xs text-slate-500">{habit.category}</div>
                                    </td>
                                    {weekDays.map(day => {
                                        const dateStr = format(day, 'yyyy-MM-dd')
                                        const isDone = habit.completedDates.includes(dateStr)
                                        const isToday = isSameDay(day, today)

                                        return (
                                            <td key={dateStr} className="text-center p-0">
                                                <button
                                                    className="w-full h-14 flex items-center justify-center hover:bg-slate-700/30 transition-colors"
                                                    onClick={() => toggleHabit(habit.id, dateStr)}
                                                >
                                                    {isDone ? (
                                                        <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                                                    ) : (
                                                        <Circle className={cn(
                                                            "w-5 h-5",
                                                            isToday ? "text-cyan-500/50" : "text-slate-600"
                                                        )} />
                                                    )}
                                                </button>
                                            </td>
                                        )
                                    })}
                                    <td className="text-right p-4 font-mono text-cyan-400 font-semibold">
                                        {percentage}%
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
