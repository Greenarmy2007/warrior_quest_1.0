"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Terminal, Save, Moon, Sun, Clock } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface Question {
    id: string
    label: string
    placeholder?: string
}

const MORNING_QUESTIONS: Question[] = [
    { id: 'q1', label: 'What is your ONE focus today?', placeholder: 'Main target...' },
    { id: 'q2', label: 'Anticipated obstacles?', placeholder: 'Potential friction...' },
    { id: 'q3', label: 'Your mindset for today?', placeholder: 'I am...' },
    { id: 'q4', label: 'Who needs your A-game?', placeholder: 'Team, Family...' },
    { id: 'q5', label: 'Your commitment?', placeholder: 'No excuses...' },
]

const EVENING_QUESTIONS: Question[] = [
    { id: 'q1', label: 'Did you execute?', placeholder: 'Yes/No...' },
    { id: 'q2', label: 'Where did discipline waver?', placeholder: 'Analysis...' },
    { id: 'q3', label: 'Key learning today?', placeholder: 'Insight...' },
    { id: 'q4', label: 'Gratitude moment?', placeholder: 'Thankful for...' },
    { id: 'q5', label: 'Tomorrow\'s adjustment?', placeholder: 'Plan...' },
]

export default function WarRoomPage() {
    const [morningAnswers, setMorningAnswers] = useState<Record<string, string>>({})
    const [eveningAnswers, setEveningAnswers] = useState<Record<string, string>>({})
    const [morningFreeForm, setMorningFreeForm] = useState("")
    const [eveningFreeForm, setEveningFreeForm] = useState("")
    const [lastSaved, setLastSaved] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState("morning")

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0]

        const mFree = localStorage.getItem(`war_room_morning_free_${today}`)
        if (mFree) setMorningFreeForm(mFree)

        const mAnswers = localStorage.getItem(`war_room_morning_answers_${today}`)
        if (mAnswers) setMorningAnswers(JSON.parse(mAnswers))

        const eFree = localStorage.getItem(`war_room_evening_free_${today}`)
        if (eFree) setEveningFreeForm(eFree)

        const eAnswers = localStorage.getItem(`war_room_evening_answers_${today}`)
        if (eAnswers) setEveningAnswers(JSON.parse(eAnswers))

    }, [])

    const handleAnswerChange = (type: 'morning' | 'evening', id: string, value: string) => {
        if (type === 'morning') {
            setMorningAnswers(prev => ({ ...prev, [id]: value }))
        } else {
            setEveningAnswers(prev => ({ ...prev, [id]: value }))
        }
    }

    const handleSave = (type: 'morning' | 'evening') => {
        const today = new Date().toISOString().split('T')[0]
        if (type === 'morning') {
            localStorage.setItem(`war_room_morning_answers_${today}`, JSON.stringify(morningAnswers))
            localStorage.setItem(`war_room_morning_free_${today}`, morningFreeForm)
            const legacyContent = MORNING_QUESTIONS.map(q => `${q.label}\n> ${morningAnswers[q.id] || '-'}`).join('\n\n') + `\n\n6. ADDITIONAL\n> ${morningFreeForm}`
            localStorage.setItem(`war_room_morning_${today}`, legacyContent)
        } else {
            localStorage.setItem(`war_room_evening_answers_${today}`, JSON.stringify(eveningAnswers))
            localStorage.setItem(`war_room_evening_free_${today}`, eveningFreeForm)
            const legacyContent = EVENING_QUESTIONS.map(q => `${q.label}\n> ${eveningAnswers[q.id] || '-'}`).join('\n\n') + `\n\n6. JOURNAL\n> ${eveningFreeForm}`
            localStorage.setItem(`war_room_evening_${today}`, legacyContent)
        }

        setLastSaved(new Date().toLocaleTimeString())
    }

    return (
        <div className="p-4 md:p-8 space-y-5 max-w-3xl mx-auto">
            <motion.header
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3"
            >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
                    <Terminal className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-white">War Room</h2>
                    <p className="text-xs text-slate-400">Daily journaling station</p>
                </div>
            </motion.header>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-slate-900/80 border border-white/10 h-12 p-1 rounded-xl">
                    <TabsTrigger
                        value="morning"
                        className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400 text-xs md:text-sm font-medium rounded-lg"
                    >
                        <Sun className="w-3.5 h-3.5 mr-1.5" /> Morning
                    </TabsTrigger>
                    <TabsTrigger
                        value="evening"
                        className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400 text-xs md:text-sm font-medium rounded-lg"
                    >
                        <Moon className="w-3.5 h-3.5 mr-1.5" /> Evening
                    </TabsTrigger>
                    <TabsTrigger
                        value="history"
                        className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400 text-xs md:text-sm font-medium rounded-lg"
                    >
                        <Clock className="w-3.5 h-3.5 mr-1.5" /> Archives
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="morning" className="mt-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-4 md:p-6 space-y-5 border-cyan-500/20"
                    >
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
                            <h3 className="text-cyan-400 text-xs uppercase tracking-widest font-semibold">Mission Parameters</h3>
                        </div>

                        <div className="space-y-4">
                            {MORNING_QUESTIONS.map((q, idx) => (
                                <div key={q.id} className="space-y-1.5">
                                    <Label className="text-slate-300 text-sm">{idx + 1}. {q.label}</Label>
                                    <Input
                                        value={morningAnswers[q.id] || ''}
                                        onChange={(e) => handleAnswerChange('morning', q.id, e.target.value)}
                                        className="bg-slate-900/50 border-white/10 text-white h-11 text-sm focus:border-cyan-500/50"
                                        placeholder={q.placeholder}
                                    />
                                </div>
                            ))}

                            <div className="space-y-1.5 pt-2 border-t border-white/5">
                                <Label className="text-cyan-400 text-xs uppercase tracking-wider">Additional Notes</Label>
                                <Textarea
                                    value={morningFreeForm}
                                    onChange={(e) => setMorningFreeForm(e.target.value)}
                                    className="min-h-[100px] bg-slate-900/50 border-white/10 text-sm text-slate-300 focus:border-cyan-500/50 resize-none"
                                    placeholder="Any extra thoughts..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px] text-slate-500">
                                {lastSaved ? `Saved: ${lastSaved}` : 'Not saved'}
                            </span>
                            <Button
                                onClick={() => handleSave('morning')}
                                className="bg-cyan-600 hover:bg-cyan-700 text-white h-10 px-4"
                            >
                                <Save className="w-4 h-4 mr-2" /> Save
                            </Button>
                        </div>
                    </motion.div>
                </TabsContent>

                <TabsContent value="evening" className="mt-4">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-4 md:p-6 space-y-5 border-indigo-500/20"
                    >
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                            <h3 className="text-indigo-400 text-xs uppercase tracking-widest font-semibold">After Action Report</h3>
                        </div>

                        <div className="space-y-4">
                            {EVENING_QUESTIONS.map((q, idx) => (
                                <div key={q.id} className="space-y-1.5">
                                    <Label className="text-slate-300 text-sm">{idx + 1}. {q.label}</Label>
                                    <Input
                                        value={eveningAnswers[q.id] || ''}
                                        onChange={(e) => handleAnswerChange('evening', q.id, e.target.value)}
                                        className="bg-slate-900/50 border-white/10 text-white h-11 text-sm focus:border-indigo-500/50"
                                        placeholder={q.placeholder}
                                    />
                                </div>
                            ))}

                            <div className="space-y-1.5 pt-2 border-t border-white/5">
                                <Label className="text-indigo-400 text-xs uppercase tracking-wider">Daily Journal</Label>
                                <Textarea
                                    value={eveningFreeForm}
                                    onChange={(e) => setEveningFreeForm(e.target.value)}
                                    className="min-h-[120px] bg-slate-900/50 border-white/10 text-sm text-slate-300 focus:border-indigo-500/50 resize-none"
                                    placeholder="Reflect on the day..."
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px] text-slate-500">
                                {lastSaved ? `Saved: ${lastSaved}` : 'Not saved'}
                            </span>
                            <Button
                                onClick={() => handleSave('evening')}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white h-10 px-4"
                            >
                                <Save className="w-4 h-4 mr-2" /> Save
                            </Button>
                        </div>
                    </motion.div>
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                    <WarRoomHistory />
                </TabsContent>
            </Tabs>
        </div>
    )
}

function WarRoomHistory() {
    const [entries, setEntries] = useState<{ date: string, type: 'morning' | 'evening', content: string }[]>([])

    useEffect(() => {
        if (typeof window === 'undefined') return

        const history: { date: string, type: 'morning' | 'evening', content: string }[] = []
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key?.startsWith('war_room_') && !key.includes('_answers_') && !key.includes('_free_')) {
                const parts = key.split('_')
                const type = parts[2] as 'morning' | 'evening'
                const date = parts[3]
                const content = localStorage.getItem(key) || ""
                history.push({ date, type, content })
            }
        }
        history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        setEntries(history)
    }, [])

    if (entries.length === 0) {
        return (
            <div className="text-center text-slate-500 py-12 glass-card">
                <Clock className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                <p className="text-sm">No archives yet</p>
                <p className="text-xs text-slate-600 mt-1">Start journaling to build history</p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {entries.map((entry, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={cn(
                        "glass-card p-4 border-l-4",
                        entry.type === 'morning'
                            ? 'border-l-cyan-500 bg-cyan-950/10'
                            : 'border-l-indigo-500 bg-indigo-950/10'
                    )}
                >
                    <div className="flex justify-between items-center mb-2">
                        <span className={cn(
                            "text-[10px] uppercase tracking-widest font-semibold",
                            entry.type === 'morning' ? 'text-cyan-400' : 'text-indigo-400'
                        )}>
                            {entry.type} - {entry.date}
                        </span>
                    </div>
                    <div className="text-xs text-slate-400 whitespace-pre-wrap line-clamp-4">
                        {entry.content}
                    </div>
                </motion.div>
            ))}
        </div>
    )
}
