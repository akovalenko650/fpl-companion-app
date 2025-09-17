'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice, formatPoints } from '@/lib/utils'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Users, 
  Trophy,
  Activity,
  Zap,
  DollarSign
} from 'lucide-react'

// Mock advanced statistics data
const mockStats = {
  topScorers: [
    { name: 'Mohamed Salah', goals: 8, assists: 4, total: 12, points: 89 },
    { name: 'Erling Haaland', goals: 12, assists: 2, total: 14, points: 95 },
    { name: 'Kevin De Bruyne', goals: 3, assists: 8, total: 11, points: 67 }
  ],
  topAssists: [
    { name: 'Kevin De Bruyne', assists: 8, goals: 3, total: 11, points: 67 },
    { name: 'Mohamed Salah', assists: 4, goals: 8, total: 12, points: 89 },
    { name: 'Bukayo Saka', assists: 6, goals: 4, total: 10, points: 72 }
  ],
  topCreators: [
    { name: 'Kevin De Bruyne', creativity: 8.9, chances: 45, points: 67 },
    { name: 'Bruno Fernandes', creativity: 8.2, chances: 38, points: 58 },
    { name: 'Mohamed Salah', creativity: 7.2, chances: 32, points: 89 }
  ],
  topDefenders: [
    { name: 'Trent Alexander-Arnold', cleanSheets: 6, assists: 3, points: 78 },
    { name: 'Virgil van Dijk', cleanSheets: 8, goals: 1, points: 82 },
    { name: 'William Saliba', cleanSheets: 7, goals: 0, points: 75 }
  ],
  valuePicks: [
    { name: 'Ollie Watkins', price: 85, points: 78, value: 0.92, position: 'FWD' },
    { name: 'Jarrod Bowen', price: 75, points: 68, value: 0.91, position: 'MID' },
    { name: 'Kieran Trippier', price: 65, points: 72, value: 1.11, position: 'DEF' }
  ],
  formLeaders: [
    { name: 'Erling Haaland', form: 8.1, last5: [12, 8, 15, 9, 11], trend: 'up' },
    { name: 'Mohamed Salah', form: 7.2, last5: [8, 12, 6, 9, 7], trend: 'up' },
    { name: 'Kevin De Bruyne', form: 6.8, last5: [5, 8, 7, 6, 9], trend: 'down' }
  ]
}

export default function StatsPage() {
  const [selectedCategory, setSelectedCategory] = useState('scorers')
  const [timeRange, setTimeRange] = useState('season')

  const categories = [
    { id: 'scorers', name: 'Top Scorers', icon: Target },
    { id: 'assists', name: 'Top Assists', icon: Users },
    { id: 'creators', name: 'Creators', icon: Activity },
    { id: 'defenders', name: 'Defenders', icon: Trophy },
    { id: 'value', name: 'Value Picks', icon: DollarSign },
    { id: 'form', name: 'Form Leaders', icon: TrendingUp }
  ]

  const timeRanges = ['Last 5', 'Last 10', 'Season']

  const getCategoryData = () => {
    switch (selectedCategory) {
      case 'scorers': return mockStats.topScorers
      case 'assists': return mockStats.topAssists
      case 'creators': return mockStats.topCreators
      case 'defenders': return mockStats.topDefenders
      case 'value': return mockStats.valuePicks
      case 'form': return mockStats.formLeaders
      default: return []
    }
  }

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'GK': return 'bg-green-100 text-green-800'
      case 'DEF': return 'bg-blue-100 text-blue-800'
      case 'MID': return 'bg-yellow-100 text-yellow-800'
      case 'FWD': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Advanced Statistics</h1>
        <p className="text-muted-foreground">
          Deep dive into player performance metrics and trends
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <Icon className="h-4 w-4" />
              {category.name}
            </Button>
          )
        })}
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        {timeRanges.map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeRange(range)}
          >
            {range}
          </Button>
        ))}
      </div>

      {/* Statistics Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {getCategoryData().map((player, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">#{index + 1}</p>
                    <p className="text-xs text-muted-foreground">Rank</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{player.name}</h3>
                    {'position' in player && player.position && (
                      <Badge className={getPositionColor(player.position)}>
                        {player.position}
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="text-2xl font-bold">{'points' in player ? player.points : 0}</p>
                  <p className="text-sm text-muted-foreground">Total Points</p>
                </div>
              </div>

              {/* Category-specific stats */}
              {selectedCategory === 'scorers' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{'goals' in player ? player.goals : 0}</p>
                    <p className="text-sm text-muted-foreground">Goals</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-600">{'assists' in player ? player.assists : 0}</p>
                    <p className="text-sm text-muted-foreground">Assists</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-purple-600">{'total' in player ? player.total : 0}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                </div>
              )}

              {selectedCategory === 'assists' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-600">{'assists' in player ? player.assists : 0}</p>
                    <p className="text-sm text-muted-foreground">Assists</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{'goals' in player ? player.goals : 0}</p>
                    <p className="text-sm text-muted-foreground">Goals</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-purple-600">{'total' in player ? player.total : 0}</p>
                    <p className="text-sm text-muted-foreground">Total</p>
                  </div>
                </div>
              )}

              {selectedCategory === 'creators' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-600">{'creativity' in player ? formatPoints(player.creativity) : '0.0'}</p>
                    <p className="text-sm text-muted-foreground">Creativity</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{'chances' in player ? player.chances : 0}</p>
                    <p className="text-sm text-muted-foreground">Chances</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-purple-600">{'points' in player ? player.points : 0}</p>
                    <p className="text-sm text-muted-foreground">Points</p>
                  </div>
                </div>
              )}

              {selectedCategory === 'defenders' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{'cleanSheets' in player ? player.cleanSheets : 0}</p>
                    <p className="text-sm text-muted-foreground">Clean Sheets</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-600">
                      {'assists' in player ? player.assists : 'goals' in player ? player.goals : 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Attacking</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-purple-600">{'points' in player ? player.points : 0}</p>
                    <p className="text-sm text-muted-foreground">Points</p>
                  </div>
                </div>
              )}

              {selectedCategory === 'value' && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{'price' in player ? formatPrice(player.price) : '£0.0m'}</p>
                    <p className="text-sm text-muted-foreground">Price</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-600">{'points' in player ? player.points : 0}</p>
                    <p className="text-sm text-muted-foreground">Points</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-purple-600">{'value' in player ? formatPoints(player.value) : '0.0'}</p>
                    <p className="text-sm text-muted-foreground">Value</p>
                  </div>
                </div>
              )}

              {selectedCategory === 'form' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Form:</span>
                    <span className="text-lg font-bold">{'form' in player ? formatPoints(player.form) : '0.0'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Last 5 Games:</span>
                    <div className="flex gap-1">
                      {'last5' in player ? player.last5.map((points, idx) => (
                        <div key={idx} className="w-6 h-6 bg-primary/20 rounded text-xs flex items-center justify-center">
                          {points}
                        </div>
                      )) : null}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Trend:</span>
                    <div className="flex items-center gap-1">
                      {'trend' in player && player.trend === 'up' ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />
                      )}
                      <span className={`text-sm ${'trend' in player && player.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                        {'trend' in player && player.trend === 'up' ? 'Rising' : 'Falling'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Season Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">156</p>
              <p className="text-sm text-muted-foreground">Total Goals</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">89</p>
              <p className="text-sm text-muted-foreground">Total Assists</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">67</p>
              <p className="text-sm text-muted-foreground">Clean Sheets</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">2,847</p>
              <p className="text-sm text-muted-foreground">Total Points</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
