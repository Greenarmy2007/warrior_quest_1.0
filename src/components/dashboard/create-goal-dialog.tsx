"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useGoals } from "@/hooks/use-goals"
import { Target, Plus } from "lucide-react"
import { Goal, Category } from "@/lib/types"
import { motion } from "framer-motion"

export function CreateGoalDialog() {
    const { addGoal } = useGoals()
    const [open, setOpen] = useState(false)
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [deadline, setDeadline] = useState("")
    const [category, setCategory] = useState<Category>("Productivity")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!title || !deadline) return

        const newGoal: Goal = {
            id: crypto.randomUUID(),
            title,
            description,
            deadline,
            category,
            createdAt: new Date().toISOString()
        }
        addGoal(newGoal)
        setOpen(false)
        setTitle("")
        setDescription("")
        setDeadline("")
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="glass-card hover:bg-cyan-500/20 hover:text-cyan-400 border-dashed border-cyan-500/30">
                    <Plus className="w-4 h-4 mr-2" /> New Goal
                </Button>
            </DialogTrigger>
            <DialogContent className="glass-card bg-slate-950/95 border-white/10 text-white">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-cyan-400" />
                        Set New Objective
                    </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    <div className="space-y-2">
                        <Label>Goal Title</Label>
                        <Input
                            placeholder="e.g., Run a Marathon"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="bg-slate-900/50 border-white/10"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Deadline</Label>
                        <Input
                            type="date"
                            value={deadline}
                            onChange={e => setDeadline(e.target.value)}
                            className="bg-slate-900/50 border-white/10"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                            <SelectTrigger className="bg-slate-900/50 border-white/10">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-950 border-white/10 text-white">
                                <SelectItem value="Productivity">Productivity</SelectItem>
                                <SelectItem value="Health">Health</SelectItem>
                                <SelectItem value="Fitness">Fitness</SelectItem>
                                <SelectItem value="Finance">Finance</SelectItem>
                                <SelectItem value="Mindfulness">Mindfulness</SelectItem>
                                <SelectItem value="Learning">Learning</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Details / Why this goal?</Label>
                        <Textarea
                            placeholder="Describe your motivation or key milestones..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="bg-slate-900/50 border-white/10 min-h-[100px]"
                        />
                    </div>
                    <Button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white shadow-lg shadow-cyan-900/20">
                        Launch Mission
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
