'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getDifficultyColor } from '@/lib/utils'
import { Trophy, TrendingUp, Shield, Target, Calendar } from 'lucide-react'
import { Team } from '@/types'

// Mock data
const mockTeams: Team[] = [
  {
    id: 1,
    name: 'Liverpool',
    shortName: 'LIV',
    strength: 4,
    strengthAttack: 4,
    strengthDefence: 3,
    strengthOverall: 4
  },
  {
    id: 2,
    name: 'Man City',
    shortName: 'MCI',
    strength: 5,
    strengthAttack: 5,
    strengthDefence: 4,
    strengthOverall: 5
  },
  {
    id: 3,
    name: 'Arsenal',
    shortName: 'ARS',
    strength: 4,
    strengthAttack: 4,
    strengthDefence: 4,
    strengthOverall: 4
  },
  {
    id: 4,
    name: 'Chelsea',
    shortName: 'CHE',
    strength: 3,
    strengthAttack: 3,
    strengthDefence: 3,
    strengthOverall: 3
  }
]

const mockFixtures = [
  {
    id: 1,
    homeTeam: { id: 1, name: 'Liverpool', shortName: 'LIV' },
    awayTeam: { id: 3, name: 'Arsenal', shortName: 'ARS' },
    difficulty: 4,
    kickoffTime: '2024-01-15T15:00:00Z',
    gameweek: 15
  },
  {
    id: 2,
    homeTeam: { id: 2, name: 'Man City', shortName: 'MCI' },
    awayTeam: { id: 4, name: 'Chelsea', shortName: 'CHE' },
    difficulty: 3,
    kickoffTime: '2024-01-15T17:30:00Z',
    gameweek: 15
  }
]

export default function TeamsPage() {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)

  const getStrengthLabel = (strength: number) => {
    if (strength >= 5) return 'Elite'
    if (strength >= 4) return 'Strong'
    if (strength >= 3) return 'Average'
    return 'Weak'
  }

  const getStrengthColor = (strength: number) => {
    if (strength >= 5) return 'text-green-600'
    if (strength >= 4) return 'text-blue-600'
    if (strength >= 3) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Teams</h1>
        <p className="text-muted-foreground">
          Team analysis, fixtures, and strength ratings
        </p>
      </div>

      {/* Teams Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mockTeams.map((team) => (
          <Card 
            key={team.id} 
            className={`cursor-pointer transition-all hover:shadow-lg ${
              selectedTeam?.id === team.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedTeam(team)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{team.name}</CardTitle>
                <Badge variant="outline">{team.shortName}</Badge>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    Attack
                  </span>
                  <span className={`font-medium ${getStrengthColor(team.strengthAttack)}`}>
                    {team.strengthAttack}/5
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Shield className="h-4 w-4" />
                    Defence
                  </span>
                  <span className={`font-medium ${getStrengthColor(team.strengthDefence)}`}>
                    {team.strengthDefence}/5
                  </span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1">
                    <Trophy className="h-4 w-4" />
                    Overall
                  </span>
                  <span className={`font-medium ${getStrengthColor(team.strengthOverall)}`}>
                    {team.strengthOverall}/5
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground text-center">
                  {getStrengthLabel(team.strengthOverall)} Team
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Team Details */}
      {selectedTeam && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                {selectedTeam.name} Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Attack Strength
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span className={`font-medium ${getStrengthColor(selectedTeam.strengthAttack)}`}>
                        {selectedTeam.strengthAttack}/5
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(selectedTeam.strengthAttack / 5) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {getStrengthLabel(selectedTeam.strengthAttack)} attacking threat
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Defence Strength
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span className={`font-medium ${getStrengthColor(selectedTeam.strengthDefence)}`}>
                        {selectedTeam.strengthDefence}/5
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(selectedTeam.strengthDefence / 5) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {getStrengthLabel(selectedTeam.strengthDefence)} defensive solidity
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Overall Rating
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span className={`font-medium ${getStrengthColor(selectedTeam.strengthOverall)}`}>
                        {selectedTeam.strengthOverall}/5
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ width: `${(selectedTeam.strengthOverall / 5) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {getStrengthLabel(selectedTeam.strengthOverall)} overall team
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Fixtures */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Upcoming Fixtures
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockFixtures
                  .filter(fixture => 
                    fixture.homeTeam.id === selectedTeam.id || 
                    fixture.awayTeam.id === selectedTeam.id
                  )
                  .map((fixture) => (
                    <div key={fixture.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <p className="font-medium">{fixture.homeTeam.shortName}</p>
                          <p className="text-xs text-muted-foreground">vs</p>
                          <p className="font-medium">{fixture.awayTeam.shortName}</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          GW {fixture.gameweek}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge 
                          className={`${getDifficultyColor(fixture.difficulty)} bg-opacity-20`}
                        >
                          Difficulty: {fixture.difficulty}/5
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(fixture.kickoffTime).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
