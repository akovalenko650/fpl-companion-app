import { Trophy, TrendingUp, Target, Calculator } from 'lucide-react'

export function Hero() {
  return (
    <div className="text-center space-y-6 py-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          FPL Companion
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Advanced analytics, predictions, and decision support for Fantasy Premier League managers
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
        <div className="flex flex-col items-center space-y-2 p-6 rounded-lg border bg-card">
          <Trophy className="h-8 w-8 text-primary" />
          <h3 className="font-semibold">Predictions</h3>
          <p className="text-sm text-muted-foreground text-center">
            Expected points, confidence intervals, and player projections
          </p>
        </div>
        
        <div className="flex flex-col items-center space-y-2 p-6 rounded-lg border bg-card">
          <TrendingUp className="h-8 w-8 text-primary" />
          <h3 className="font-semibold">Analytics</h3>
          <p className="text-sm text-muted-foreground text-center">
            Advanced metrics, form analysis, and performance insights
          </p>
        </div>
        
        <div className="flex flex-col items-center space-y-2 p-6 rounded-lg border bg-card">
          <Target className="h-8 w-8 text-primary" />
          <h3 className="font-semibold">Optimization</h3>
          <p className="text-sm text-muted-foreground text-center">
            Captaincy choices, transfer recommendations, and chip strategy
          </p>
        </div>
        
        <div className="flex flex-col items-center space-y-2 p-6 rounded-lg border bg-card">
          <Calculator className="h-8 w-8 text-primary" />
          <h3 className="font-semibold">Simulator</h3>
          <p className="text-sm text-muted-foreground text-center">
            What-if scenarios and team projection tools
          </p>
        </div>
      </div>
    </div>
  )
}
