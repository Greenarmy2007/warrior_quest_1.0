"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { Habit, Goal } from '@/lib/types'
import { format, subDays, getDay, isBefore, startOfDay } from 'date-fns'

const HABITS_STORAGE_KEY = 'premium_habit_tracker_data'
const XP_STORAGE_KEY = 'premium_habit_tracker_xp'
const STREAK_STORAGE_KEY = 'premium_habit_tracker_streak'
const MAX_STREAK_STORAGE_KEY = 'premium_habit_tracker_max_streak'
const GOALS_STORAGE_KEY = 'premium_habit_tracker_goals'
const USER_NAME_KEY = 'user_name'
const THEME_KEY = 'warrior_quest_theme'
const SETTINGS_KEY = 'warrior_quest_settings'

const DEFAULT_HABITS: Habit[] = [
    {
        id: '1',
        title: 'Morning Meditation',
        category: 'Mindfulness',
        frequency: 'daily',
        targetDays: [0, 1, 2, 3, 4, 5, 6],
        color: 'emerald',
        icon: 'Brain',
        streak: 0,
        completedDates: [],
        archived: false,
        createdAt: new Date().toISOString(),
        type: 'essential'
    },
    {
        id: '2',
        title: 'Deep Work Session',
        category: 'Productivity',
        frequency: 'daily',
        targetDays: [1, 2, 3, 4, 5],
        color: 'amber',
        icon: 'Zap',
        streak: 0,
        completedDates: [],
        archived: false,
        createdAt: new Date().toISOString(),
        type: 'essential'
    }
]

export type AppTheme = 'cyan' | 'crimson' | 'emerald' | 'amber' | 'slate'

interface AppSettings {
    notifications: boolean
    marketingReminders: boolean
    hardcoreMode: boolean
}

interface HabitContextType {
    habits: Habit[]
    goals: Goal[]
    totalXP: number
    perfectDayStreak: number
    maxStreak: number
    userName: string
    theme: AppTheme
    settings: AppSettings
    isLoaded: boolean
    showVictory: boolean
    clearVictory: () => void
    addHabit: (habit: Habit) => void
    toggleHabit: (id: string, date: string) => void
    deleteHabit: (id: string) => void
    addGoal: (goal: Goal) => void
    deleteGoal: (id: string) => void
    updateUserName: (name: string) => void
    updateTheme: (theme: AppTheme) => void
    updateSettings: (settings: Partial<AppSettings>) => void
    getHabitsForDay: (dateStr: string, habitsList: Habit[]) => Habit[]
    clearAllData: () => void
    todayStats: { total: number; completed: number; isPerfect: boolean; essentialTotal: number; essentialCompleted: number }
}

const HabitContext = createContext<HabitContextType | undefined>(undefined)

export function HabitProvider({ children }: { children: React.ReactNode }) {
    const [habits, setHabits] = useState<Habit[]>([])
    const [goals, setGoals] = useState<Goal[]>([])
    const [totalXP, setTotalXP] = useState(0)
    const [perfectDayStreak, setPerfectDayStreak] = useState(0)
    const [maxStreak, setMaxStreak] = useState(0)
    const [showVictory, setShowVictory] = useState(false)
    const [userName, setUserName] = useState('Warrior')
    const [theme, setTheme] = useState<AppTheme>('cyan')
    const [settings, setSettings] = useState<AppSettings>({
        notifications: true,
        marketingReminders: false,
        hardcoreMode: false
    })
    const [isLoaded, setIsLoaded] = useState(false)

    const wasProtocolActiveOnDate = useCallback((habit: Habit, dateStr: string) => {
        const checkDate = startOfDay(new Date(dateStr))
        const createdDate = startOfDay(new Date(habit.createdAt))
        return !isBefore(checkDate, createdDate)
    }, [])

    useEffect(() => {
        const storedHabits = localStorage.getItem(HABITS_STORAGE_KEY)
        const storedGoals = localStorage.getItem(GOALS_STORAGE_KEY)
        const storedXP = localStorage.getItem(XP_STORAGE_KEY)
        const storedStreak = localStorage.getItem(STREAK_STORAGE_KEY)
        const storedMaxStreak = localStorage.getItem(MAX_STREAK_STORAGE_KEY)
        const storedName = localStorage.getItem(USER_NAME_KEY)
        const storedTheme = localStorage.getItem(THEME_KEY)
        const storedSettings = localStorage.getItem(SETTINGS_KEY)

        if (storedHabits) {
            try {
                const parsed = JSON.parse(storedHabits)
                setHabits(parsed.map((h: any) => ({ ...h, type: h.type || 'essential' })))
            } catch (e) { setHabits(DEFAULT_HABITS) }
        } else {
            setHabits(DEFAULT_HABITS)
        }

        if (storedGoals) {
            try { setGoals(JSON.parse(storedGoals)) } catch (e) { setGoals([]) }
        }

        if (storedXP) setTotalXP(parseInt(storedXP) || 0)
        if (storedStreak) setPerfectDayStreak(parseInt(storedStreak) || 0)
        if (storedMaxStreak) setMaxStreak(parseInt(storedMaxStreak) || 0)
        if (storedName) setUserName(storedName)
        if (storedTheme) setTheme(storedTheme as AppTheme)
        if (storedSettings) {
            try { setSettings(JSON.parse(storedSettings)) } catch (e) { }
        }

        setIsLoaded(true)
    }, [])

    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits))
            localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals))
            localStorage.setItem(XP_STORAGE_KEY, totalXP.toString())
            localStorage.setItem(STREAK_STORAGE_KEY, perfectDayStreak.toString())
            localStorage.setItem(MAX_STREAK_STORAGE_KEY, maxStreak.toString())
            localStorage.setItem(USER_NAME_KEY, userName)
            localStorage.setItem(THEME_KEY, theme)
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))

            // Apply theme-global class
            document.documentElement.setAttribute('data-theme', theme)
        }
    }, [habits, goals, totalXP, perfectDayStreak, maxStreak, userName, theme, settings, isLoaded])

    const getHabitsForDay = useCallback((dateStr: string, habitsList: Habit[]) => {
        const dayOfWeek = getDay(new Date(dateStr))
        return habitsList.filter(h => {
            const isTargetDay = h.frequency === 'daily' || (h.targetDays && h.targetDays.includes(dayOfWeek))
            return isTargetDay && wasProtocolActiveOnDate(h, dateStr)
        })
    }, [wasProtocolActiveOnDate])

    const isPerfectDay = useCallback((dateStr: string, habitsList: Habit[]) => {
        const dayHabits = getHabitsForDay(dateStr, habitsList)
        const essentialHabits = dayHabits.filter(h => (h.type || 'essential') === 'essential')
        if (essentialHabits.length === 0) return false
        return essentialHabits.every(h => h.completedDates.includes(dateStr))
    }, [getHabitsForDay])

    const calculatePerfectDayStreak = useCallback((habitsList: Habit[]) => {
        const todayStr = format(new Date(), 'yyyy-MM-dd')
        let streak = 0
        let checkDate = new Date()
        if (!isPerfectDay(todayStr, habitsList)) {
            checkDate = subDays(new Date(), 1)
        }
        for (let i = 0; i < 365; i++) {
            const dateStr = format(checkDate, 'yyyy-MM-dd')
            if (isPerfectDay(dateStr, habitsList)) {
                streak++
                checkDate = subDays(checkDate, 1)
            } else break
        }
        return streak
    }, [isPerfectDay])

    const toggleHabit = (id: string, date: string) => {
        setHabits(prev => {
            const habitIndex = prev.findIndex(h => h.id === id)
            if (habitIndex === -1) return prev
            const habit = prev[habitIndex]
            const isCompleting = !habit.completedDates.includes(date)
            const updatedHabits = prev.map(h => h.id === id ? {
                ...h,
                completedDates: isCompleting ? [...h.completedDates, date] : h.completedDates.filter(d => d !== date)
            } : h)

            if (isCompleting) {
                let gain = (habit.type === 'bonus' ? 20 : 10)
                if ((habit.type || 'essential') === 'essential' && isPerfectDay(date, updatedHabits)) {
                    const newStreak = calculatePerfectDayStreak(updatedHabits)
                    gain += 50 * Math.min(newStreak, 10)
                }
                setTotalXP(curr => curr + gain)
            } else {
                let loss = (habit.type === 'bonus' ? 20 : 10)
                if ((habit.type || 'essential') === 'essential' && isPerfectDay(date, prev)) {
                    const oldStreak = calculatePerfectDayStreak(prev)
                    loss += 50 * Math.min(oldStreak, 10)
                }
                setTotalXP(curr => Math.max(0, curr - loss))
            }
            return updatedHabits
        })
    }

    const clearAllData = () => {
        setHabits(DEFAULT_HABITS)
        setGoals([])
        setTotalXP(0)
        setPerfectDayStreak(0)
        setMaxStreak(0)
        localStorage.clear()
    }

    const clearVictory = () => setShowVictory(false)

    const addHabit = (habit: Habit) => setHabits(prev => [...prev, habit])
    const deleteHabit = (id: string) => setHabits(prev => prev.filter(h => h.id !== id))
    const addGoal = (goal: Goal) => setGoals(prev => [...prev, goal])
    const deleteGoal = (id: string) => setGoals(prev => prev.filter(g => g.id !== id))
    const updateUserName = (name: string) => setUserName(name)
    const updateTheme = (t: AppTheme) => setTheme(t)
    const updateSettings = (s: Partial<AppSettings>) => setSettings(prev => ({ ...prev, ...s }))

    const todayStats = useMemo(() => {
        const todayStr = format(new Date(), 'yyyy-MM-dd')
        const todayHabits = getHabitsForDay(todayStr, habits)
        const essential = todayHabits.filter(h => (h.type || 'essential') === 'essential')
        const completedTotal = todayHabits.filter(h => h.completedDates.includes(todayStr)).length
        return {
            total: todayHabits.length,
            completed: completedTotal,
            essentialTotal: essential.length,
            essentialCompleted: essential.filter(h => h.completedDates.includes(todayStr)).length,
            isPerfect: essential.length > 0 && essential.every(h => h.completedDates.includes(todayStr))
        }
    }, [habits, getHabitsForDay])

    const prevIsPerfectRef = React.useRef(false)

    useEffect(() => {
        if (isLoaded) {
            const current = calculatePerfectDayStreak(habits)
            setPerfectDayStreak(current)

            if (current > maxStreak) {
                setMaxStreak(current)
            }

            // Check if today is currently perfect
            const todayStr = format(new Date(), 'yyyy-MM-dd')
            const dayHabits = getHabitsForDay(todayStr, habits)
            const essential = dayHabits.filter(h => (h.type || 'essential') === 'essential')
            const isPerfectNow = essential.length > 0 && essential.every(h => h.completedDates.includes(todayStr))

            // Trigger victory only if it became perfect just now
            if (isPerfectNow && !prevIsPerfectRef.current) {
                setShowVictory(true)
            }

            prevIsPerfectRef.current = isPerfectNow
        }
    }, [habits, isLoaded, calculatePerfectDayStreak, maxStreak, getHabitsForDay])

    const value = {
        habits, goals, totalXP, perfectDayStreak, maxStreak, userName, theme, settings, isLoaded, showVictory,
        addHabit, toggleHabit, deleteHabit, addGoal, deleteGoal, updateUserName, updateTheme, updateSettings,
        getHabitsForDay, clearAllData, todayStats, clearVictory
    }

    return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>
}

export function useHabits() {
    const context = useContext(HabitContext)
    if (!context) throw new Error('useHabits context error')
    const { goals, addGoal, deleteGoal, ...rest } = context
    return rest
}

export function useGoals() {
    const context = useContext(HabitContext)
    if (!context) throw new Error('useGoals context error')
    return { goals: context.goals, addGoal: context.addGoal, deleteGoal: context.deleteGoal, isLoaded: context.isLoaded }
}
