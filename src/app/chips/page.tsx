'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice, formatPoints } from '@/lib/utils'
import { 
  Zap, 
  Target, 
  Users, 
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'

// Mock data for chip strategy
const mockChips = [
  {
    id: 'wildcard',
    name: 'Wildcard',
    description: 'Make unlimited transfers for one gameweek',
    used: false,
    gameweekUsed: null,
    recommendedGameweek: 16,
    confidence: 0.85,
    reasoning: [
      'Good fixture swing coming up',
      'Several players returning from injury',
      'Price changes expected this week'
    ]
  },
  {
    id: 'triple_captain',
    name: 'Triple Captain',
    description: 'Your captain scores triple points',
    used: false,
    gameweekUsed: null,
    recommendedGameweek: 18,
    confidence: 0.78,
    reasoning: [
      'Salah has excellent fixture',
      'High confidence in performance',
      'Low risk of rotation'
    ]
  },
  {
    id: 'bench_boost',
    name: 'Bench Boost',
    description: 'Your bench players also score points',
    used: false,
    gameweekUsed: null,
    recommendedGameweek: 20,
    confidence: 0.72,
    reasoning: [
      'Strong bench options available',
      'Good fixture spread',
      'No major injuries expected'
    ]
  },
  {
    id: 'free_hit',
    name: 'Free Hit',
    description: 'Make unlimited transfers for one gameweek only',
    used: false,
    gameweekUsed: null,
    recommendedGameweek: 22,
    confidence: 0.68,
    reasoning: [
      'Blank gameweek expected',
      'Limited options available',
      'Good opportunity to gain points'
    ]
  }
]

const mockGameweeks = [
  { number: 15, difficulty: 3, notes: 'Normal difficulty' },
  { number: 16, difficulty: 2, notes: 'Easy fixtures - Wildcard recommended' },
  { number: 17, difficulty: 4, notes: 'Hard fixtures' },
  { number: 18, difficulty: 2, notes: 'Easy fixtures - Triple Captain recommended' },
  { number: 19, difficulty: 3, notes: 'Normal difficulty' },
  { number: 20, difficulty: 2, notes: 'Easy fixtures - Bench Boost recommended' },
  { number: 21, difficulty: 4, notes: 'Hard fixtures' },
  { number: 22, difficulty: 5, notes: 'Blank gameweek - Free Hit recommended' }
]

export default function ChipsPage() {
  const [selectedChip, setSelectedChip] = useState<string | null>(null)
  const [showStrategy, setShowStrategy] = useState(false)

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 2) return 'text-green-600'
    if (difficulty <= 3) return 'text-yellow-600'
    if (difficulty <= 4) return 'text-orange-600'
    return 'text-red-600'
  }

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 2) return 'Easy'
    if (difficulty <= 3) return 'Medium'
    if (difficulty <= 4) return 'Hard'
    return 'Very Hard'
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600'
    if (confidence >= 0.6) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return 'High'
    if (confidence >= 0.6) return 'Medium'
    return 'Low'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Chip Strategy Planner</h1>
        <p className="text-muted-foreground">
          Plan when to use your chips for maximum impact
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chip Recommendations */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Chip Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockChips.map((chip) => (
                <div 
                  key={chip.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    selectedChip === chip.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedChip(chip.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge variant={chip.used ? 'secondary' : 'default'}>
                        {chip.used ? 'Used' : 'Available'}
                      </Badge>
                      <h3 className="font-semibold">{chip.name}</h3>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        GW {chip.recommendedGameweek}
                      </p>
                      <p className={`text-xs font-medium ${getConfidenceColor(chip.confidence)}`}>
                        {getConfidenceLabel(chip.confidence)} confidence
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">
                    {chip.description}
                  </p>
                  
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">Why this gameweek:</h4>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {chip.reasoning.slice(0, 2).map((reason, idx) => (
                        <li key={idx} className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-green-600" />
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Strategy Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Strategy Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-900">Current Status</p>
                  <p className="text-xs text-blue-700 mt-1">
                    {mockChips.filter(c => !c.used).length} chips remaining
                  </p>
                </div>
                
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-900">Next Recommended</p>
                  <p className="text-xs text-green-700 mt-1">
                    Wildcard in Gameweek 16
                  </p>
                </div>
                
                <div className="p-3 bg-yellow-50 rounded-lg">
                  <p className="text-sm font-medium text-yellow-900">Timing</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    Use chips during easy fixture runs for maximum impact
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Gameweek Calendar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Gameweek Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockGameweeks.map((gw) => (
                  <div key={gw.number} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="font-bold">GW {gw.number}</p>
                        <p className="text-xs text-muted-foreground">Gameweek</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium">{gw.notes}</p>
                        <p className="text-xs text-muted-foreground">
                          Difficulty: {getDifficultyLabel(gw.difficulty)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <Badge 
                        className={`${getDifficultyColor(gw.difficulty)} bg-opacity-20`}
                      >
                        {gw.difficulty}/5
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {gw.difficulty <= 2 ? 'Chip Opportunity' : 
                         gw.difficulty >= 4 ? 'Avoid Chips' : 'Normal'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chip Usage Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Usage Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900">Wildcard</p>
                <p className="text-xs text-blue-700 mt-1">
                  Use during fixture swings or when you need major team changes
                </p>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm font-medium text-green-900">Triple Captain</p>
                <p className="text-xs text-green-700 mt-1">
                  Use on players with easy fixtures and high expected points
                </p>
              </div>
              
              <div className="p-3 bg-yellow-50 rounded-lg">
                <p className="text-sm font-medium text-yellow-900">Bench Boost</p>
                <p className="text-xs text-yellow-700 mt-1">
                  Use when you have strong bench options and good fixtures
                </p>
              </div>
              
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm font-medium text-purple-900">Free Hit</p>
                <p className="text-xs text-purple-700 mt-1">
                  Use during blank gameweeks or when you need temporary changes
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
