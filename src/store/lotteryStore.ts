import { create } from 'zustand'
import { Lottery, Participant, LotteryResult } from '../types/lottery'

interface LotteryState {
  lotteries: Lottery[]
  currentLottery: Lottery | null
  participants: Participant[]
  results: LotteryResult[]
  isLoading: boolean
  error: string | null
  setLotteries: (lotteries: Lottery[]) => void
  setCurrentLottery: (lottery: Lottery | null) => void
  setParticipants: (participants: Participant[]) => void
  setResults: (results: LotteryResult[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
}

export const useLotteryStore = create<LotteryState>((set) => ({
  lotteries: [],
  currentLottery: null,
  participants: [],
  results: [],
  isLoading: false,
  error: null,
  setLotteries: (lotteries) => set({ lotteries }),
  setCurrentLottery: (currentLottery) => set({ currentLottery }),
  setParticipants: (participants) => set({ participants }),
  setResults: (results) => set({ results }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}))