"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useHabits } from "@/hooks/use-habits"
import { Plus, ShieldAlert, Zap } from "lucide-react"
import { Habit } from "@/lib/types"
import { motion } from "framer-motion"

interface CreateHabitDialogProps {
    isMobile?: boolean
}

export function CreateHabitDialog({ isMobile }: CreateHabitDialogProps) {
    const { addHabit } = useHabits()
    const [open, setOpen] = useState(false)
    const [title, setTitle] = useState("")
    const [category, setCategory] = useState("Productivity")
    const [frequency, setFrequency] = useState("daily")
    const [type, setType] = useState<"essential" | "bonus">("essential")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const newHabit: Habit = {
            id: crypto.randomUUID(),
            title,
            category: category as any,
            frequency: frequency as any,
            targetDays: frequency === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : [],
            color: type === 'bonus' ? 'purple' : 'emerald',
            icon: type === 'bonus' ? 'Zap' : 'Shield',
            streak: 0,
            completedDates: [],
            archived: false,
            createdAt: new Date().toISOString(),
            type
        }
        addHabit(newHabit)
        setOpen(false)
        setTitle("")
        setType("essential")
    }

    const FormContent = () => (
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
                <Label>Protocol Name</Label>
                <Input
                    placeholder="e.g., Deep Work, 5AM Wake Up"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="bg-slate-900/50 border-white/10"
                    required
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Mission Type</Label>
                    <Select value={type} onValueChange={(v) => setType(v as any)}>
                        <SelectTrigger className="bg-slate-900/50 border-white/10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-950 border-white/10 text-white">
                            <SelectItem value="essential">
                                <div className="flex items-center gap-2">
                                    <ShieldAlert className="w-3 h-3 text-red-400" />
                                    <span>Essential</span>
                                </div>
                            </SelectItem>
                            <SelectItem value="bonus">
                                <div className="flex items-center gap-2">
                                    <Zap className="w-3 h-3 text-purple-400" />
                                    <span>Bonus Quest</span>
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <p className="text-[10px] text-slate-500 italic mt-1">
                        {type === 'essential' ? 'Affects streak if missed.' : 'Optional. Extra XP, no streak penalty.'}
                    </p>
                </div>

                <div className="space-y-2">
                    <Label>Frequency</Label>
                    <Select value={frequency} onValueChange={setFrequency}>
                        <SelectTrigger className="bg-slate-900/50 border-white/10">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-950 border-white/10 text-white">
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="bg-slate-900/50 border-white/10 text-white">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-950 border-white/10 text-white">
                        <SelectItem value="Productivity">Productivity</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                        <SelectItem value="Mindfulness">Mindfulness</SelectItem>
                        <SelectItem value="Learning">Learning</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white shadow-lg shadow-cyan-900/20">
                Initialize Protocol
            </Button>
        </form>
    )

    if (isMobile) {
        return (
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <motion.button className="fab" whileTap={{ scale: 0.9 }} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <Plus className="w-6 h-6 text-white" />
                    </motion.button>
                </DialogTrigger>
                <DialogContent className="glass-card bg-slate-950/95 border-white/10 mx-4 max-w-[calc(100%-2rem)] rounded-2xl overflow-y-auto max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle className="text-white">New Protocol</DialogTitle>
                    </DialogHeader>
                    <FormContent />
                </DialogContent>
            </Dialog>
        )
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="glass-card hover:bg-cyan-500/20 hover:text-cyan-400 border-dashed border-cyan-500/30">
                    <Plus className="w-4 h-4 mr-2" /> New Protocol
                </Button>
            </DialogTrigger>
            <DialogContent className="glass-card bg-slate-950/95 border-white/10 text-white">
                <DialogHeader>
                    <DialogTitle>Define New Protocol</DialogTitle>
                </DialogHeader>
                <FormContent />
            </DialogContent>
        </Dialog>
    )
}
