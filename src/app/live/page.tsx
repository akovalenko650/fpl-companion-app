'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatPrice, formatPoints } from '@/lib/utils'
import { 
  Play, 
  Pause, 
  RefreshCw, 
  Target, 
  TrendingUp,
  Clock,
  Users,
  Trophy
} from 'lucide-react'

// Mock live data
const mockLiveData = {
  gameweek: 15,
  status: 'live',
  fixtures: [
    {
      id: 1,
      homeTeam: 'Liverpool',
      awayTeam: 'Arsenal',
      homeScore: 2,
      awayScore: 1,
      status: 'live',
      minute: 67,
      homePlayers: [
        { name: 'Mohamed Salah', position: 'MID', points: 8, goals: 1, assists: 1 },
        { name: 'Virgil van Dijk', position: 'DEF', points: 6, cleanSheet: false },
        { name: 'Alisson', position: 'GK', points: 3, saves: 4 }
      ],
      awayPlayers: [
        { name: 'Bukayo Saka', position: 'MID', points: 5, goals: 0, assists: 1 },
        { name: 'William Saliba', position: 'DEF', points: 2, cleanSheet: false }
      ]
    },
    {
      id: 2,
      homeTeam: 'Man City',
      awayTeam: 'Chelsea',
      homeScore: 3,
      awayScore: 0,
      status: 'finished',
      minute: 90,
      homePlayers: [
        { name: 'Erling Haaland', position: 'FWD', points: 12, goals: 2, assists: 0 },
        { name: 'Kevin De Bruyne', position: 'MID', points: 9, goals: 1, assists: 1 },
        { name: 'Ederson', position: 'GK', points: 6, cleanSheet: true }
      ],
      awayPlayers: [
        { name: 'Thiago Silva', position: 'DEF', points: 1, cleanSheet: false }
      ]
    }
  ],
  topPerformers: [
    { name: 'Erling Haaland', points: 12, team: 'Man City', position: 'FWD' },
    { name: 'Kevin De Bruyne', points: 9, team: 'Man City', position: 'MID' },
    { name: 'Mohamed Salah', points: 8, team: 'Liverpool', position: 'MID' }
  ]
}

export default function LivePage() {
  const [isLive, setIsLive] = useState(true)
  const [liveData, setLiveData] = useState(mockLiveData)
  const [selectedFixture, setSelectedFixture] = useState<number | null>(null)

  useEffect(() => {
    if (!isLive) return

    const interval = setInterval(() => {
      // Simulate live updates
      setLiveData(prev => ({
        ...prev,
        fixtures: prev.fixtures.map(fixture => ({
          ...fixture,
          minute: fixture.status === 'live' ? Math.min(fixture.minute + 1, 90) : fixture.minute,
          homePlayers: fixture.homePlayers.map(player => ({
            ...player,
            points: player.points + (Math.random() > 0.9 ? 1 : 0)
          }))
        }))
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [isLive])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'text-red-600 bg-red-100'
      case 'finished': return 'text-green-600 bg-green-100'
      case 'upcoming': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'live': return <Play className="h-4 w-4" />
      case 'finished': return <Trophy className="h-4 w-4" />
      case 'upcoming': return <Clock className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Live Gameweek Tracker</h1>
          <p className="text-muted-foreground">
            Real-time updates and live scores
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant={isLive ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsLive(!isLive)}
            className="flex items-center gap-2"
          >
            {isLive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isLive ? 'Live' : 'Paused'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLiveData(mockLiveData)}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Gameweek Status */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">GW {liveData.gameweek}</p>
                <p className="text-sm text-muted-foreground">Gameweek</p>
              </div>
              <Badge className={getStatusColor(liveData.status)}>
                {getStatusIcon(liveData.status)}
                <span className="ml-1 capitalize">{liveData.status}</span>
              </Badge>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                {liveData.fixtures.filter(f => f.status === 'live').length} Live
              </p>
              <p className="text-sm text-muted-foreground">
                {liveData.fixtures.filter(f => f.status === 'finished').length} Finished
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Fixtures */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold">Live Fixtures</h2>
          {liveData.fixtures.map((fixture) => (
            <Card 
              key={fixture.id} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedFixture === fixture.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedFixture(selectedFixture === fixture.id ? null : fixture.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="font-medium">{fixture.homeTeam}</p>
                      <p className="text-2xl font-bold">{fixture.homeScore}</p>
                    </div>
                    
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">vs</p>
                      {fixture.status === 'live' && (
                        <p className="text-sm font-medium">{fixture.minute}'</p>
                      )}
                    </div>
                    
                    <div className="text-center">
                      <p className="font-medium">{fixture.awayTeam}</p>
                      <p className="text-2xl font-bold">{fixture.awayScore}</p>
                    </div>
                  </div>
                  
                  <Badge className={getStatusColor(fixture.status)}>
                    {getStatusIcon(fixture.status)}
                    <span className="ml-1 capitalize">{fixture.status}</span>
                  </Badge>
                </div>

                {/* Player Performance */}
                {selectedFixture === fixture.id && (
                  <div className="space-y-3 pt-4 border-t">
                    <h4 className="font-semibold">Top Performers</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[...fixture.homePlayers, ...fixture.awayPlayers]
                        .sort((a, b) => b.points - a.points)
                        .slice(0, 6)
                        .map((player, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 border rounded">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">#{idx + 1}</span>
                              <div>
                                <p className="text-sm font-medium">{player.name}</p>
                                <p className="text-xs text-muted-foreground">{player.position}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">{player.points} pts</p>
                              <p className="text-xs text-muted-foreground">
                                {(player.goals || 0) > 0 && `${player.goals}G`}
                                {(player.assists || 0) > 0 && `${player.assists}A`}
                                {player.cleanSheet && 'CS'}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Live Leaderboard */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Live Leaderboard</h2>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {liveData.topPerformers.map((player, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary">#{index + 1}</p>
                    </div>
                    <div>
                      <p className="font-medium">{player.name}</p>
                      <p className="text-sm text-muted-foreground">{player.team}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-bold">{player.points} pts</p>
                    <Badge variant="outline">{player.position}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Live Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Live Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm">Total Goals:</span>
                <span className="font-medium">8</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Total Assists:</span>
                <span className="font-medium">5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Clean Sheets:</span>
                <span className="font-medium">2</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Bonus Points:</span>
                <span className="font-medium">12</span>
              </div>
            </CardContent>
          </Card>

          {/* Live Updates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Live Updates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="p-2 bg-green-50 rounded text-sm">
                <p className="font-medium text-green-900">67' GOAL!</p>
                <p className="text-green-700">Salah scores for Liverpool</p>
              </div>
              <div className="p-2 bg-blue-50 rounded text-sm">
                <p className="font-medium text-blue-900">45' ASSIST!</p>
                <p className="text-blue-700">De Bruyne assists Haaland</p>
              </div>
              <div className="p-2 bg-yellow-50 rounded text-sm">
                <p className="font-medium text-yellow-900">30' CLEAN SHEET!</p>
                <p className="text-yellow-700">Ederson keeps clean sheet</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
