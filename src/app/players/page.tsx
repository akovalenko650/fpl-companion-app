'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatPrice, formatPoints, getPositionColor } from '@/lib/utils'
import { Search, Filter, TrendingUp, TrendingDown, Star } from 'lucide-react'
import { Player } from '@/types'

// Mock data - will be replaced with API calls
const mockPlayers: Player[] = [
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

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>(mockPlayers)
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>(mockPlayers)
  const [searchTerm, setSearchTerm] = useState('')
  const [positionFilter, setPositionFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('expectedPoints')

  const positions = ['ALL', 'GK', 'DEF', 'MID', 'FWD']

  useEffect(() => {
    let filtered = players

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(player =>
        player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.team.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by position
    if (positionFilter !== 'ALL') {
      filtered = filtered.filter(player => player.position === positionFilter)
    }

    // Sort players
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'expectedPoints':
          return b.expectedPoints - a.expectedPoints
        case 'totalPoints':
          return (b.totalPoints || 0) - (a.totalPoints || 0)
        case 'form':
          return (b.form || 0) - (a.form || 0)
        case 'price':
          return b.price - a.price
        case 'selectedBy':
          return (b.selectedBy || 0) - (a.selectedBy || 0)
        default:
          return 0
      }
    })

    setFilteredPlayers(filtered)
  }, [players, searchTerm, positionFilter, sortBy])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Players</h1>
          <p className="text-muted-foreground">
            Advanced player analytics and predictions
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search players or teams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              {positions.map((pos) => (
                <Button
                  key={pos}
                  variant={positionFilter === pos ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPositionFilter(pos)}
                >
                  {pos}
                </Button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="expectedPoints">Expected Points</option>
              <option value="totalPoints">Total Points</option>
              <option value="form">Form</option>
              <option value="price">Price</option>
              <option value="selectedBy">Ownership</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlayers.map((player) => (
          <Card key={player.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{player.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{player.team.name}</p>
                </div>
                <Badge className={getPositionColor(player.position)}>
                  {player.position}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Key Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{formatPoints(player.expectedPoints)}</p>
                  <p className="text-xs text-muted-foreground">Expected Points</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{formatPrice(player.price)}</p>
                  <p className="text-xs text-muted-foreground">Price</p>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total Points:</span>
                  <span className="font-medium">{player.totalPoints || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Form:</span>
                  <span className="font-medium">{formatPoints(player.form || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Ownership:</span>
                  <span className="font-medium">{((player.selectedBy || 0) * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Confidence:</span>
                  <span className="font-medium">{((player.confidence || 0) * 100).toFixed(0)}%</span>
                </div>
              </div>

              {/* Advanced Stats */}
              <div className="pt-2 border-t">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="text-center">
                    <p className="font-medium">{player.stats?.goals || 0}</p>
                    <p className="text-muted-foreground">Goals</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{player.stats?.assists || 0}</p>
                    <p className="text-muted-foreground">Assists</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{player.stats?.bonus || 0}</p>
                    <p className="text-muted-foreground">Bonus</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <Button size="sm" className="flex-1">
                  <Star className="h-4 w-4 mr-1" />
                  Watch
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  Compare
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPlayers.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No players found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
