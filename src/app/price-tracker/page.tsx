'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatPrice, getPositionColor } from '@/lib/utils'
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Star } from 'lucide-react'
import { PriceChange } from '@/types'

// Mock data
const mockPriceChanges: PriceChange[] = [
  {
    playerId: 1,
    name: 'Mohamed Salah',
    currentPrice: 130,
    predictedChange: 0.1,
    confidence: 0.75,
    reason: 'High transfer activity'
  },
  {
    playerId: 2,
    name: 'Erling Haaland',
    currentPrice: 140,
    predictedChange: -0.1,
    confidence: 0.65,
    reason: 'Low form and ownership'
  },
  {
    playerId: 3,
    name: 'Kevin De Bruyne',
    currentPrice: 105,
    predictedChange: 0.2,
    confidence: 0.85,
    reason: 'Returning from injury'
  },
  {
    playerId: 4,
    name: 'Trent Alexander-Arnold',
    currentPrice: 85,
    predictedChange: 0.1,
    confidence: 0.70,
    reason: 'Attacking returns and clean sheets'
  },
  {
    playerId: 5,
    name: 'Bukayo Saka',
    currentPrice: 88,
    predictedChange: -0.1,
    confidence: 0.60,
    reason: 'Form dip and tough fixtures'
  }
]

export default function PriceTrackerPage() {
  const [watchedPlayers, setWatchedPlayers] = useState<number[]>([])
  const [filter, setFilter] = useState<'all' | 'rising' | 'falling' | 'watched'>('all')

  const addToWatchlist = (playerId: number) => {
    setWatchedPlayers([...watchedPlayers, playerId])
  }

  const removeFromWatchlist = (playerId: number) => {
    setWatchedPlayers(watchedPlayers.filter(id => id !== playerId))
  }

  const getChangeIcon = (change: number) => {
    return change > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />
  }

  const getChangeColor = (change: number) => {
    return change > 0 ? 'text-green-600' : 'text-red-600'
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const filteredChanges = mockPriceChanges.filter(change => {
    switch (filter) {
      case 'rising':
        return change.predictedChange > 0
      case 'falling':
        return change.predictedChange < 0
      case 'watched':
        return watchedPlayers.includes(change.playerId)
      default:
        return true
    }
  })

  const risingCount = mockPriceChanges.filter(c => c.predictedChange > 0).length
  const fallingCount = mockPriceChanges.filter(c => c.predictedChange < 0).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Price Tracker</h1>
        <p className="text-muted-foreground">
          Monitor and predict player price changes
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-green-600">{risingCount}</p>
                <p className="text-sm text-muted-foreground">Rising</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold text-red-600">{fallingCount}</p>
                <p className="text-sm text-muted-foreground">Falling</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold text-yellow-600">{watchedPlayers.length}</p>
                <p className="text-sm text-muted-foreground">Watched</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-blue-600">{mockPriceChanges.length}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              All Players
            </Button>
            <Button
              variant={filter === 'rising' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('rising')}
            >
              Rising
            </Button>
            <Button
              variant={filter === 'falling' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('falling')}
            >
              Falling
            </Button>
            <Button
              variant={filter === 'watched' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('watched')}
            >
              Watched
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Price Changes List */}
      <div className="space-y-4">
        {filteredChanges.map((change) => (
          <Card key={change.playerId} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="font-medium">{change.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Current: {formatPrice(change.currentPrice)}
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center gap-1">
                      {getChangeIcon(change.predictedChange)}
                      <span className={`font-bold text-lg ${getChangeColor(change.predictedChange)}`}>
                        {change.predictedChange > 0 ? '+' : ''}{formatPrice(change.predictedChange)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Predicted: {formatPrice(change.currentPrice + change.predictedChange)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className={`text-sm font-medium ${getConfidenceColor(change.confidence)}`}>
                      {Math.round(change.confidence * 100)}% confidence
                    </p>
                    <p className="text-xs text-muted-foreground">{change.reason}</p>
                  </div>
                  
                  <Button
                    size="sm"
                    variant={watchedPlayers.includes(change.playerId) ? 'default' : 'outline'}
                    onClick={() => 
                      watchedPlayers.includes(change.playerId) 
                        ? removeFromWatchlist(change.playerId)
                        : addToWatchlist(change.playerId)
                    }
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredChanges.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No players found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* Price Change Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Price Change Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900">How Prices Change</p>
            <p className="text-xs text-blue-700 mt-1">
              Prices change based on transfer activity. More transfers in = price rise, more transfers out = price fall.
            </p>
          </div>
          
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-sm font-medium text-green-900">Best Time to Buy</p>
            <p className="text-xs text-green-700 mt-1">
              Buy players early in the week before price rises, especially after good performances.
            </p>
          </div>
          
          <div className="p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm font-medium text-yellow-900">Monitor Closely</p>
            <p className="text-xs text-yellow-700 mt-1">
              Watch players with high confidence predictions and act quickly on price changes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
