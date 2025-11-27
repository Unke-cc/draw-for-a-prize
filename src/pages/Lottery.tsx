import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Trophy, Play, RotateCcw, Upload, Hash } from 'lucide-react'
import { Participant } from '../types/lottery'

export default function Lottery() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [participants, setParticipants] = useState<Participant[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [winner, setWinner] = useState<Participant | null>(null)
  const [showWinner, setShowWinner] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [importText, setImportText] = useState('')
  const [drawMode, setDrawMode] = useState<'participant' | 'number'>('participant')
  const [numberStart, setNumberStart] = useState<number>(1)
  const [numberEnd, setNumberEnd] = useState<number>(100)
  const [winnerNumber, setWinnerNumber] = useState<number | null>(null)

  useEffect(() => {}, [id])

  const addParticipant = () => {
    const name = prompt('请输入参与者姓名：')
    if (name && name.trim()) {
      const key = name.trim()
      const exists = participants.some(p => p.name.trim() === key)
      if (exists) {
        alert('该参与者已存在')
        return
      }
      const newParticipant: Participant = {
        id: Date.now().toString(),
        lottery_id: id!,
        name: key,
        joined_at: new Date().toISOString()
      }
      setParticipants([...participants, newParticipant])
    }
  }

  const importParticipants = () => {
    const lines = importText
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l.length > 0)
    if (lines.length === 0) {
      alert('请输入需要导入的参与者数据')
      return
    }
    const now = new Date().toISOString()
    const existing = new Set(participants.map(p => p.name.trim()))
    const batch = new Set<string>()
    const names: string[] = []
    for (const line of lines) {
      const parts = line.split(',').map(s => s.trim()).filter(Boolean)
      const name = (parts[0] || '').trim()
      if (!name) continue
      if (existing.has(name)) continue
      if (batch.has(name)) continue
      batch.add(name)
      names.push(name)
    }
    if (names.length === 0) {
      alert('所有导入的参与者均重复或无效')
      return
    }
    const newList: Participant[] = names.map((name, idx) => ({
      id: (Date.now() + idx).toString(),
      lottery_id: id!,
      name,
      joined_at: now
    }))
    const skipped = lines.length - names.length
    setParticipants(prev => [...prev, ...newList])
    setImportText('')
    setShowImport(false)
    if (skipped > 0) {
      alert(`已导入 ${newList.length} 人，跳过重复 ${skipped} 人`)
    }
  }

  const startDraw = () => {
    if (drawMode === 'participant') {
      const pool = Array.from(new Map(participants.map(p => [p.name.trim(), p])).values())
      if (pool.length === 0) {
        alert('请先添加或导入参与者！')
        return
      }
    } else {
      const start = Math.floor(numberStart)
      const end = Math.floor(numberEnd)
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
        alert('请填写有效的序号范围')
        return
      }
    }

    setIsDrawing(true)
    setShowWinner(false)
    setWinner(null)
    setWinnerNumber(null)

    setTimeout(() => {
      if (drawMode === 'participant') {
        const pool = Array.from(new Map(participants.map(p => [p.name.trim(), p])).values())
        const randomIndex = Math.floor(Math.random() * pool.length)
        const selectedWinner = pool[randomIndex]
        setWinner(selectedWinner)
      } else {
        const start = Math.floor(numberStart)
        const end = Math.floor(numberEnd)
        const range = end - start + 1
        const selected = start + Math.floor(Math.random() * range)
        setWinnerNumber(selected)
      }
      setIsDrawing(false)
      setShowWinner(true)
    }, 3000)
  }

  const resetDraw = () => {
    setWinner(null)
    setShowWinner(false)
    setIsDrawing(false)
    setWinnerNumber(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            返回首页
          </button>
          <h1 className="text-3xl font-bold text-blue-900">🎉 抽奖活动</h1>
          <div className="w-20"></div>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {/* Draw Control */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
              抽奖控制
            </h2>

            <div className="text-center">
              <div className="flex justify-center gap-2 mb-6">
                <button
                  onClick={() => setDrawMode('participant')}
                  className={`px-4 py-2 rounded-lg border ${
                    drawMode === 'participant' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  按参与者抽奖
                </button>
                <button
                  onClick={() => setDrawMode('number')}
                  className={`px-4 py-2 rounded-lg border ${
                    drawMode === 'number' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'
                  }`}
                >
                  按序号抽奖
                </button>
              </div>

              <div className="mb-8">
                <div className="text-4xl mb-4">
                  {isDrawing ? '🎲' : '🏆'}
                </div>
                <p className="text-lg text-gray-600">
                  {isDrawing ? '抽奖进行中...' : drawMode === 'participant' ? '在参与者中随机抽取' : `在 ${numberStart} - ${numberEnd} 范围内随机抽取`}
                </p>
              </div>

              {drawMode === 'number' && (
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-left">
                    <label className="text-sm text-gray-600 mb-1 block">起始序号</label>
                    <div className="flex items-center gap-2">
                      <Hash className="w-5 h-5 text-gray-500" />
                      <input
                        type="number"
                        value={numberStart}
                        onChange={(e) => setNumberStart(Number(e.target.value))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="text-left">
                    <label className="text-sm text-gray-600 mb-1 block">结束序号</label>
                    <div className="flex items-center gap-2">
                      <Hash className="w-5 h-5 text-gray-500" />
                      <input
                        type="number"
                        value={numberEnd}
                        onChange={(e) => setNumberEnd(Number(e.target.value))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <button
                  onClick={startDraw}
                  disabled={
                    isDrawing || (drawMode === 'number' ? !(Number.isFinite(numberStart) && Number.isFinite(numberEnd) && Math.floor(numberStart) <= Math.floor(numberEnd)) : false)
                  }
                  className={`w-full py-4 rounded-xl font-bold text-xl transition-all transform ${
                    isDrawing
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white hover:scale-105 shadow-lg'
                  }`}
                >
                  {isDrawing ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      抽奖中...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Play className="w-6 h-6" />
                      开始抽奖
                    </div>
                  )}
                </button>

                {(winner || winnerNumber !== null) && (
                  <button
                    onClick={resetDraw}
                    className="w-full py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-5 h-5" />
                    重新抽奖
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Participants List */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
                <User className="w-6 h-6 text-blue-600" />
                参与者列表
              </h2>
              <button
                onClick={addParticipant}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                添加参与者
              </button>
            </div>

            <div className="mb-4">
              <button
                onClick={() => setShowImport(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <Upload className="w-5 h-5" />
                批量导入
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
                >
                  <span className="font-medium text-gray-800">{participant.name}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(participant.joined_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>

            {participants.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <User className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>还没有参与者，点击上方按钮添加</p>
              </div>
            )}
          </div>
        </div>

        {/* Winner Modal */}
        {showWinner && (winner || winnerNumber !== null) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center animate-pulse">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">恭喜中奖！</h3>
              <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white p-6 rounded-xl mb-6">
                <p className="text-3xl font-bold">{winner ? winner.name : `序号：${winnerNumber}`}</p>
              </div>
              <button
                onClick={() => setShowWinner(false)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                确定
              </button>
            </div>
          </div>
        )}

        {showImport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">批量导入参与者</h3>
              <p className="text-sm text-gray-600 mb-3">每行一个参与者名，或按“姓名,邮箱,电话”格式；支持直接粘贴。</p>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={8}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={"张三\n李四\n王五"}
              />
              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setShowImport(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700"
                >
                  取消
                </button>
                <button
                  onClick={importParticipants}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  导入
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
