import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Lottery } from '../types/lottery'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [lotteries, setLotteries] = useState<Lottery[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchLotteries()
  }, [])

  const fetchLotteries = async () => {
    try {
      // Demo mode - return empty array if no Supabase config
      if (!import.meta.env.VITE_SUPABASE_URL) {
        setLotteries([])
        return
      }
      
      const { data, error } = await supabase
        .from('lotteries')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setLotteries(data || [])
    } catch (error) {
      console.error('Error fetching lotteries:', error)
      setLotteries([]) // Fallback to empty array
    } finally {
      setLoading(false)
    }
  }

  const createNewLottery = () => {
    const newLottery = {
      name: `抽奖活动 ${new Date().toLocaleDateString()}`,
      description: '新创建的抽奖活动',
      prize_count: 1,
      status: 'draft' as const,
    }
    
    // For demo purposes, navigate to a mock lottery
    const mockId = 'demo-' + Date.now()
    navigate(`/lottery/${mockId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-xl text-blue-600">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">🎉 抽奖程序</h1>
          <p className="text-lg text-blue-700">创建和管理您的抽奖活动</p>
        </div>

        <div className="flex justify-center mb-8">
          <button
            onClick={createNewLottery}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            创建新抽奖
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lotteries.map((lottery) => (
            <div
              key={lottery.id}
              className="bg-white rounded-xl shadow-lg p-6 border border-blue-200 hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => navigate(`/lottery/${lottery.id}`)}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{lottery.name}</h3>
              <p className="text-gray-600 mb-4">{lottery.description}</p>
              <div className="flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  lottery.status === 'active' ? 'bg-green-100 text-green-800' :
                  lottery.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {lottery.status === 'active' ? '进行中' : 
                   lottery.status === 'completed' ? '已结束' : '草稿'}
                </span>
                <span className="text-sm text-gray-500">
                  奖品: {lottery.prize_count} 个
                </span>
              </div>
            </div>
          ))}
        </div>

        {lotteries.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎲</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">还没有抽奖活动</h3>
            <p className="text-gray-500 mb-6">点击上方按钮创建您的第一个抽奖活动</p>
          </div>
        )}
      </div>
    </div>
  )
}