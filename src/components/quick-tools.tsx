'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calculator, Target, TrendingUp, DollarSign } from 'lucide-react'

const tools = [
  {
    title: 'What-If Simulator',
    description: 'Simulate your team\'s projected points',
    icon: Calculator,
    href: '/simulator'
  },
  {
    title: 'Captain Optimizer',
    description: 'Find the best captain choice',
    icon: Target,
    href: '/captaincy'
  },
  {
    title: 'Transfer Recommendations',
    description: 'Get transfer suggestions',
    icon: TrendingUp,
    href: '/transfers'
  },
  {
    title: 'Price Tracker',
    description: 'Monitor price changes',
    icon: DollarSign,
    href: '/price-tracker'
  }
]

export function QuickTools() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Tools</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {tools.map((tool, index) => {
          const Icon = tool.icon
          return (
            <Button
              key={index}
              variant="outline"
              className="w-full justify-start h-auto p-4"
              asChild
            >
              <a href={tool.href}>
                <Icon className="h-4 w-4 mr-3" />
                <div className="text-left">
                  <p className="font-medium">{tool.title}</p>
                  <p className="text-sm text-muted-foreground">{tool.description}</p>
                </div>
              </a>
            </Button>
          )
        })}
      </CardContent>
    </Card>
  )
}
