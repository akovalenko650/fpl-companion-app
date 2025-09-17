'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatPrice, formatPoints, getPositionColor } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

// Mock data - will be replaced with real API data
const predictions = [
  {
    id: 1,
    name: 'Mohamed Salah',
    position: 'MID',
    team: 'Liverpool',
    price: 130,
    expectedPoints: 8.4,
    confidence: 0.85,
    change: 0.3,
    factors: ['Great fixture', 'In form', 'High xG']
  },
  {
    id: 2,
    name: 'Erling Haaland',
    position: 'FWD',
    team: 'Man City',
    price: 140,
    expectedPoints: 7.8,
    confidence: 0.92,
    change: -0.1,
    factors: ['Easy fixture', 'Consistent', 'High ownership']
  },
  {
    id: 3,
    name: 'Kevin De Bruyne',
    position: 'MID',
    team: 'Man City',
    price: 105,
    expectedPoints: 7.2,
    confidence: 0.78,
    change: 0.5,
    factors: ['Returning from injury', 'Good form', 'Set pieces']
  },
  {
    id: 4,
    name: 'Trent Alexander-Arnold',
    position: 'DEF',
    team: 'Liverpool',
    price: 85,
    expectedPoints: 6.9,
    confidence: 0.88,
    change: 0.2,
    factors: ['Attacking returns', 'Clean sheet chance', 'Assists']
  },
  {
    id: 5,
    name: 'Bukayo Saka',
    position: 'MID',
    team: 'Arsenal',
    price: 88,
    expectedPoints: 6.5,
    confidence: 0.82,
    change: -0.2,
    factors: ['Good fixture', 'Penalties', 'Form dip']
  }
]

export function TopPredictions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Predictions - Gameweek 15</CardTitle>
        <p className="text-sm text-muted-foreground">
          Expected points for this gameweek based on our models
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {predictions.map((player) => (
            <div key={player.id} className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <p className="text-sm font-medium">{player.name}</p>
                  <p className="text-xs text-muted-foreground">{player.team}</p>
                </div>
                <Badge className={getPositionColor(player.position)}>
                  {player.position}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  {formatPrice(player.price)}
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-lg font-bold">{formatPoints(player.expectedPoints)} pts</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.round(player.confidence * 100)}% confidence
                  </p>
                </div>
                
                <div className="flex items-center space-x-1">
                  {player.change > 0 ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                  <span className={`text-sm font-medium ${
                    player.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {player.change > 0 ? '+' : ''}{formatPoints(player.change)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
