'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice, formatPoints, getPositionColor } from '@/lib/utils'
import { 
  Users, 
  TrendingUp, 
  Target, 
  DollarSign, 
  BarChart3,
  Plus,
  X
} from 'lucide-react'
import { Player } from '@/types'

// Mock data
const availablePlayers: Player[] = [
  {
    id: 1,
    name: 'Mohamed Salah',
    position: 'MID',
    team: { id: 1, name: 'Liverpool', shortName: 'LIV', strength: 4, strengthAttack: 4, strengthDefence: 3, strengthOverall: 4 },
    price: 130,
    totalPoints: 89,
    form: 7.2,
    selectedBy: 0.45,
    expectedPoints: 8.4,
    confidence: 0.85,
    stats: {
      goals: 8,
      assists: 4,
      cleanSheets: 0,
      goalsConceded: 0,
      ownGoals: 0,
      penaltiesSaved: 0,
      penaltiesMissed: 0,
      yellowCards: 2,
      redCards: 0,
      saves: 0,
      bonus: 12,
      bps: 156,
      influence: 8.5,
      creativity: 7.2,
      threat: 9.1,
      ict_index: 8.3,
      expectedGoals: 7.2,
      expectedAssists: 3.8,
      expectedGoalInvolvements: 11.0,
      expectedGoalsConceded: 0
    }
  },
  {
    id: 2,
    name: 'Erling Haaland',
    position: 'FWD',
    team: { id: 2, name: 'Man City', shortName: 'MCI', strength: 5, strengthAttack: 5, strengthDefence: 4, strengthOverall: 5 },
    price: 140,
    totalPoints: 95,
    form: 8.1,
    selectedBy: 0.78,
    expectedPoints: 7.8,
    confidence: 0.92,
    stats: {
      goals: 12,
      assists: 2,
      cleanSheets: 0,
      goalsConceded: 0,
      ownGoals: 0,
      penaltiesSaved: 0,
      penaltiesMissed: 0,
      yellowCards: 1,
      redCards: 0,
      saves: 0,
      bonus: 15,
      bps: 189,
      influence: 9.2,
      creativity: 4.1,
      threat: 9.8,
      ict_index: 7.7,
      expectedGoals: 11.8,
      expectedAssists: 1.9,
      expectedGoalInvolvements: 13.7,
      expectedGoalsConceded: 0
    }
  },
  {
    id: 3,
    name: 'Kevin De Bruyne',
    position: 'MID',
    team: { id: 2, name: 'Man City', shortName: 'MCI', strength: 5, strengthAttack: 5, strengthDefence: 4, strengthOverall: 5 },
    price: 105,
    totalPoints: 67,
    form: 6.8,
    selectedBy: 0.23,
    expectedPoints: 7.2,
    confidence: 0.78,
    stats: {
      goals: 3,
      assists: 8,
      cleanSheets: 0,
      goalsConceded: 0,
      ownGoals: 0,
      penaltiesSaved: 0,
      penaltiesMissed: 0,
      yellowCards: 3,
      redCards: 0,
      saves: 0,
      bonus: 8,
      bps: 134,
      influence: 7.8,
      creativity: 8.9,
      threat: 6.2,
      ict_index: 7.6,
      expectedGoals: 2.8,
      expectedAssists: 7.1,
      expectedGoalInvolvements: 9.9,
      expectedGoalsConceded: 0
    }
  }
]

export default function ComparePage() {
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([])
  const [searchTerm, setSearchTerm] = useState('')

  const addPlayer = (player: Player) => {
    if (selectedPlayers.length >= 3) {
      alert('Maximum 3 players can be compared')
      return
    }
    if (selectedPlayers.find(p => p.id === player.id)) {
      alert('Player already selected')
      return
    }
    setSelectedPlayers([...selectedPlayers, player])
  }

  const removePlayer = (playerId: number) => {
    setSelectedPlayers(selectedPlayers.filter(p => p.id !== playerId))
  }

  const filteredPlayers = availablePlayers.filter(player =>
    player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    player.team.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getComparisonValue = (player: Player, metric: string) => {
    switch (metric) {
      case 'expectedPoints':
        return player.expectedPoints
      case 'price':
        return player.price
      case 'form':
        return player.form || 0
      case 'totalPoints':
        return player.totalPoints || 0
      case 'goals':
        return player.stats?.goals || 0
      case 'assists':
        return player.stats?.assists || 0
      case 'ict_index':
        return player.stats?.ict_index || 0
      default:
        return 0
    }
  }

  const getBestPlayer = (metric: string) => {
    if (selectedPlayers.length === 0) return null
    return selectedPlayers.reduce((best, current) => 
      getComparisonValue(current, metric) > getComparisonValue(best, metric) ? current : best
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Player Comparison</h1>
        <p className="text-muted-foreground">
          Compare up to 3 players side by side
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Player Selection */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Select Players
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search players..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredPlayers.map((player) => (
                  <div 
                    key={player.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted cursor-pointer"
                    onClick={() => addPlayer(player)}
                  >
                    <div className="flex items-center gap-3">
                      <Badge className={getPositionColor(player.position)}>
                        {player.position}
                      </Badge>
                      <div>
                        <p className="font-medium">{player.name}</p>
                        <p className="text-sm text-muted-foreground">{player.team.name}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-medium">{formatPrice(player.price)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatPoints(player.expectedPoints)} pts
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Selected Players */}
          {selectedPlayers.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Players</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {selectedPlayers.map((player) => (
                  <div key={player.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Badge className={getPositionColor(player.position)}>
                        {player.position}
                      </Badge>
                      <span className="text-sm font-medium">{player.name}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removePlayer(player.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Comparison Table */}
        <div className="lg:col-span-2">
          {selectedPlayers.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select players to compare their stats and performance
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Comparison Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Metric</th>
                        {selectedPlayers.map((player) => (
                          <th key={player.id} className="text-center p-2">
                            <div className="flex flex-col items-center">
                              <Badge className={getPositionColor(player.position)}>
                                {player.position}
                              </Badge>
                              <span className="text-sm font-medium mt-1">{player.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { key: 'expectedPoints', label: 'Expected Points', icon: Target },
                        { key: 'price', label: 'Price', icon: DollarSign },
                        { key: 'form', label: 'Form', icon: TrendingUp },
                        { key: 'totalPoints', label: 'Total Points', icon: BarChart3 },
                        { key: 'goals', label: 'Goals', icon: Target },
                        { key: 'assists', label: 'Assists', icon: Target },
                        { key: 'ict_index', label: 'ICT Index', icon: BarChart3 }
                      ].map((metric) => {
                        const Icon = metric.icon
                        const bestPlayer = getBestPlayer(metric.key)
                        
                        return (
                          <tr key={metric.key} className="border-b">
                            <td className="p-2">
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span className="font-medium">{metric.label}</span>
                              </div>
                            </td>
                            {selectedPlayers.map((player) => {
                              const value = getComparisonValue(player, metric.key)
                              const isBest = bestPlayer?.id === player.id
                              
                              return (
                                <td key={player.id} className={`p-2 text-center ${
                                  isBest ? 'bg-green-50 font-bold' : ''
                                }`}>
                                  {metric.key === 'price' ? formatPrice(value) : 
                                   metric.key === 'expectedPoints' || metric.key === 'form' ? formatPoints(value) :
                                   value}
                                  {isBest && <span className="ml-1 text-green-600">★</span>}
                                </td>
                              )
                            })}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
