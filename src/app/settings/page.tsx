"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
    Settings, User, ShieldAlert, Trash2,
    Bell, Activity, Sword, Palette, Zap, Flame
} from "lucide-react"
import { useState } from "react"
import { useHabits } from "@/hooks/use-habits"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

export default function SettingsPage() {
    const {
        userName, updateUserName, habits,
        totalXP, clearAllData, perfectDayStreak,
        theme, updateTheme, settings, updateSettings
    } = useHabits()

    const [name, setName] = useState(userName)
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
    const [showResetConfirm, setShowResetConfirm] = useState(false)

    const handleSaveName = () => {
        setSaveStatus('saving')
        updateUserName(name)
        setTimeout(() => setSaveStatus('saved'), 600)
        setTimeout(() => setSaveStatus('idle'), 3000)
    }

    const themes: { id: any, name: string, color: string, glow: string }[] = [
        { id: 'cyan', name: 'Cyber Neon', color: 'bg-cyan-500', glow: 'shadow-[0_0_15px_rgba(6,182,212,0.5)]' },
        { id: 'crimson', name: 'Spartan Blood', color: 'bg-rose-600', glow: 'shadow-[0_0_15px_rgba(225,29,72,0.5)]' },
        { id: 'emerald', name: 'Ghost Ops', color: 'bg-emerald-500', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.5)]' },
        { id: 'amber', name: 'Desert Sun', color: 'bg-amber-500', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.5)]' },
        { id: 'slate', name: 'Stealth Matte', color: 'bg-slate-400', glow: 'shadow-[0_0_15px_rgba(148,163,184,0.5)]' },
    ]

    return (
        <div className="p-4 md:p-8 space-y-6 max-w-2xl mx-auto pb-24">
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
                        <Settings className="w-7 h-7 text-cyan-500" />
                        Command Settings
                    </h2>
                    <p className="text-xs md:text-sm text-slate-400 mt-1">Warrior Config & Visual Arsenal</p>
                </div>
            </motion.header>

            <div className="space-y-4">
                {/* 1. Identity Section */}
                <SectionCard title="Warrior Designation" icon={User} iconColor="text-cyan-400">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-slate-400 text-[10px] uppercase font-bold tracking-widest">Codename</Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="bg-slate-900/50 border-white/10 text-white focus:ring-1 focus:ring-cyan-500 h-11"
                                placeholder="Enter designation..."
                            />
                        </div>
                        <Button
                            onClick={handleSaveName}
                            disabled={saveStatus === 'saving'}
                            className={cn(
                                "w-full transition-all duration-300 font-bold",
                                saveStatus === 'saved' ? "bg-emerald-600" : "bg-cyan-600 hover:bg-cyan-700"
                            )}
                        >
                            {saveStatus === 'saving' ? 'Processing...' : saveStatus === 'saved' ? 'Identity Secured' : 'Update Credentials'}
                        </Button>
                    </div>
                </SectionCard>

                {/* 2. The Armory (Visuals) */}
                <SectionCard title="The Armory" subtitle="Visual UI Customization" icon={Palette} iconColor="text-rose-400">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {themes.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => updateTheme(t.id as any)}
                                className={cn(
                                    "p-3 rounded-xl border flex flex-col items-center gap-2 transition-all group",
                                    theme === t.id
                                        ? "bg-white/10 border-white/20 shadow-lg"
                                        : "bg-slate-900/40 border-white/5 opacity-60 hover:opacity-100"
                                )}
                            >
                                <div className={cn("w-6 h-6 rounded-full", t.color, theme === t.id && t.glow)} />
                                <span className="text-[9px] font-bold uppercase tracking-tighter text-white">{t.name}</span>
                            </button>
                        ))}
                    </div>
                </SectionCard>

                {/* 3. Strategic Alerts */}
                <SectionCard title="Strategic Alerts" subtitle="Mission-Critical Notifications" icon={Bell} iconColor="text-amber-400">
                    <div className="space-y-3">
                        <ToggleItem
                            label="Daily Briefings"
                            subtitle="Morning protocol reminders"
                            checked={settings.notifications}
                            onCheckedChange={(v: boolean) => updateSettings({ notifications: v })}
                        />
                        <ToggleItem
                            label="Combat Warnings"
                            subtitle="Alerts when a streak is in danger"
                            checked={settings.hardcoreMode}
                            onCheckedChange={(v: boolean) => updateSettings({ hardcoreMode: v })}
                        />
                        <ToggleItem
                            label="Rank-Up Intel"
                            subtitle="Celebrate XP milestones"
                            checked={settings.marketingReminders}
                            onCheckedChange={(v: boolean) => updateSettings({ marketingReminders: v })}
                        />
                    </div>
                </SectionCard>

                {/* 4. Combat Intel */}
                <SectionCard title="Combat Intel" icon={Activity} iconColor="text-emerald-400">
                    <div className="grid grid-cols-3 gap-2">
                        <StatBox label="Protocols" value={habits.length} icon={Sword} />
                        <StatBox label="Total XP" value={totalXP.toLocaleString()} icon={Zap} />
                        <StatBox label="Meters" value={`${perfectDayStreak}d`} icon={Flame} />
                    </div>
                </SectionCard>

                {/* 5. Hazardous Zone */}
                <div className="pt-4 px-2">
                    <AnimatePresence mode="wait">
                        {!showResetConfirm ? (
                            <button
                                onClick={() => setShowResetConfirm(true)}
                                className="text-[10px] text-red-500/50 hover:text-red-500 uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
                            >
                                <Trash2 className="w-3 h-3" />
                                Initiate Reset Protocol
                            </button>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-4 rounded-xl border border-red-500/50 bg-red-500/5 space-y-4"
                            >
                                <div className="text-center">
                                    <h4 className="text-red-500 font-bold text-xs uppercase tracking-widest">Total Wipe Inevitable</h4>
                                    <p className="text-[10px] text-slate-500 mt-1 italic">This resets all rank, XP, and active protocols.</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={() => setShowResetConfirm(false)} className="flex-1 bg-slate-800 text-xs">Abort</Button>
                                    <Button onClick={() => { clearAllData(); window.location.reload(); }} className="flex-1 bg-red-600 text-xs font-bold">Wipe Intelligence</Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

function SectionCard({ title, subtitle, icon: Icon, iconColor, children }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5"
        >
            <div className="flex items-center gap-4 mb-5">
                <div className={cn("w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center border border-white/5 shadow-inner", iconColor)}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
                    {subtitle && <p className="text-[10px] text-slate-500 uppercase tracking-widest">{subtitle}</p>}
                </div>
            </div>
            {children}
        </motion.div>
    )
}

function ToggleItem({ label, subtitle, checked, onCheckedChange }: any) {
    return (
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-white/5">
            <div className="flex flex-col">
                <span className="text-xs font-semibold text-white">{label}</span>
                <span className="text-[9px] text-slate-500">{subtitle}</span>
            </div>
            <Switch checked={checked} onCheckedChange={onCheckedChange} />
        </div>
    )
}

function StatBox({ label, value, icon: Icon }: any) {
    return (
        <div className="p-3 bg-slate-900/60 rounded-xl border border-white/5 text-center flex flex-col items-center gap-1">
            <Icon className="w-3 h-3 text-slate-600" />
            <div className="text-sm font-bold text-white leading-none">{value}</div>
            <div className="text-[8px] text-slate-500 uppercase font-bold tracking-tighter">{label}</div>
        </div>
    )
}
