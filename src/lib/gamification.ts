export type Rank = 'Initiate' | 'Apprentice' | 'Operative' | 'Sentinel' | 'Vanguard' | 'Commander' | 'Warlord' | 'Legend'

export interface RankDetails {
    title: Rank
    minXP: number
    color: string
    neon: string
    icon: string
}

// Much harder XP thresholds
// Perfect days give 50-500 XP (with streaks), regular completions only 5 XP
// To reach Warlord, you need ~30 perfect days with decent streaks
export const RANKS: RankDetails[] = [
    { title: 'Initiate', minXP: 0, color: 'text-zinc-400', neon: 'shadow-[0_0_10px_rgba(161,161,170,0.3)]', icon: 'Shield' },
    { title: 'Apprentice', minXP: 100, color: 'text-slate-300', neon: 'shadow-[0_0_12px_rgba(203,213,225,0.3)]', icon: 'BookOpen' },
    { title: 'Operative', minXP: 500, color: 'text-cyan-400', neon: 'shadow-[0_0_15px_rgba(34,211,238,0.4)]', icon: 'Crosshair' },
    { title: 'Sentinel', minXP: 1500, color: 'text-blue-400', neon: 'shadow-[0_0_15px_rgba(96,165,250,0.4)]', icon: 'Eye' },
    { title: 'Vanguard', minXP: 3500, color: 'text-indigo-400', neon: 'shadow-[0_0_20px_rgba(129,140,248,0.5)]', icon: 'Sword' },
    { title: 'Commander', minXP: 7000, color: 'text-purple-400', neon: 'shadow-[0_0_25px_rgba(192,132,252,0.5)]', icon: 'Crown' },
    { title: 'Warlord', minXP: 15000, color: 'text-amber-400', neon: 'shadow-[0_0_30px_rgba(251,191,36,0.6)]', icon: 'Flame' },
    { title: 'Legend', minXP: 30000, color: 'text-rose-400', neon: 'shadow-[0_0_40px_rgba(251,113,133,0.7)]', icon: 'Star' },
]

export function getRank(xp: number): RankDetails {
    return RANKS.slice().reverse().find(r => xp >= r.minXP) || RANKS[0]
}

export function getNextRank(xp: number): RankDetails | null {
    const currentRank = getRank(xp)
    const currentIndex = RANKS.findIndex(r => r.title === currentRank.title)
    if (currentIndex < RANKS.length - 1) {
        return RANKS[currentIndex + 1]
    }
    return null
}

export function getProgressToNextRank(xp: number): number {
    const currentRank = getRank(xp)
    const nextRank = getNextRank(xp)

    if (!nextRank) return 100 // Max rank

    const xpInCurrentRank = xp - currentRank.minXP
    const xpNeededForNext = nextRank.minXP - currentRank.minXP

    return Math.min(100, Math.round((xpInCurrentRank / xpNeededForNext) * 100))
}
