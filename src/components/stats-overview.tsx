'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Users, Target, DollarSign } from 'lucide-react'

// Mock data - will be replaced with real API data
const stats = [
  {
    title: 'Top Expected Points',
    value: '8.4',
    change: '+0.3',
    icon: TrendingUp,
    description: 'Salah this gameweek'
  },
  {
    title: 'Most Transferred In',
    value: '127K',
    change: '+15K',
    icon: Users,
    description: 'Haaland this week'
  },
  {
    title: 'Best Captain Choice',
    value: '92%',
    change: '+5%',
    icon: Target,
    description: 'Confidence rating'
  },
  {
    title: 'Price Rises Predicted',
    value: '12',
    change: '+3',
    icon: DollarSign,
    description: 'Players this week'
  }
]

export function StatsOverview() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{stat.title}</p>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-green-600">{stat.change}</p>
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
