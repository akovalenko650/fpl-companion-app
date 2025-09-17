'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatPrice, formatPoints } from '@/lib/utils'
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Users, 
  DollarSign, 
  BarChart3,
  Activity,
  Zap
} from 'lucide-react'
import { predictionEngine } from '@/lib/prediction-engine'
import { Player } from '@/types'

// Mock data for analytics
const mockAnalytics = {
  topPerformers: [
    { name: 'Mohamed Salah', points: 89, change: 12, trend: 'up' },
    { name: 'Erling Haaland', points: 95, change: 8, trend: 'up' },
    { name: 'Kevin De Bruyne', points: 67, change: -3, trend: 'down' }
  ],
  priceMovements: [
    { name: 'Salah', current: 130, change: 0.1, trend: 'up' },
    { name: 'Haaland', current: 140, change: -0.1, trend: 'down' },
    { name: 'De Bruyne', current: 105, change: 0.2, trend: 'up' }
  ],
  teamStrengths: [
    { name: 'Liverpool', strength: 4.2, trend: 'up' },
    { name: 'Man City', strength: 4.8, trend: 'up' },
    { name: 'Arsenal', strength: 4.1, trend: 'down' }
  ],
  predictions: [
    { player: 'Salah', expected: 8.4, confidence: 85 },
    { player: 'Haaland', expected: 7.8, confidence: 92 },
    { player: 'De Bruyne', expected: 7.2, confidence: 78 }
  ]
}

export function AnalyticsDashboard() {
  const [selectedMetric, setSelectedMetric] = useState('overview')
  const [timeRange, setTimeRange] = useState('7d')

  const metrics = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'players', name: 'Players', icon: Users },
    { id: 'teams', name: 'Teams', icon: Target },
    { id: 'prices', name: 'Prices', icon: DollarSign }
  ]

  const timeRanges = ['24h', '7d', '30d', 'All']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Advanced insights and performance metrics
          </p>
        </div>
        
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
      </div>

      {/* Metric Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Button
              key={metric.id}
              variant={selectedMetric === metric.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedMetric(metric.id)}
              className="flex items-center gap-2"
            >
              <Icon className="h-4 w-4" />
              {metric.name}
            </Button>
          )
        })}
      </div>

      {/* Overview Metrics */}
      {selectedMetric === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">8.4</p>
                  <p className="text-sm text-muted-foreground">Avg Expected Points</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-600">+12</p>
                  <p className="text-sm text-muted-foreground">Rising Players</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold">£2.1m</p>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">94%</p>
                  <p className="text-sm text-muted-foreground">Accuracy</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Players Analytics */}
      {selectedMetric === 'players' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Performers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockAnalytics.topPerformers.map((player, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">#{index + 1}</span>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-sm text-muted-foreground">{player.points} points</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {player.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${
                      player.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {player.trend === 'up' ? '+' : ''}{player.change}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Prediction Accuracy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockAnalytics.predictions.map((pred, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{pred.player}</p>
                    <p className="text-sm text-muted-foreground">
                      Expected: {formatPoints(pred.expected)} pts
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <Badge variant="outline">{pred.confidence}%</Badge>
                    <p className="text-xs text-muted-foreground mt-1">Confidence</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Teams Analytics */}
      {selectedMetric === 'teams' && (
        <Card>
          <CardHeader>
            <CardTitle>Team Strength Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAnalytics.teamStrengths.map((team, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="font-medium">{team.name}</p>
                      <p className="text-sm text-muted-foreground">Strength Rating</p>
                    </div>
                    
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(team.strength / 5) * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {team.strength}/5.0
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {team.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-sm text-muted-foreground">
                      {team.trend === 'up' ? 'Improving' : 'Declining'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Price Analytics */}
      {selectedMetric === 'prices' && (
        <Card>
          <CardHeader>
            <CardTitle>Price Movement Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockAnalytics.priceMovements.map((movement, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium">{movement.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Current: {formatPrice(movement.current)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {movement.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      movement.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {movement.change > 0 ? '+' : ''}{formatPrice(movement.change)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
