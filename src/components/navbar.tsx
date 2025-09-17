'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Trophy, BarChart3, Users, Calculator, Target, TrendingUp, DollarSign, GitCompare, Zap, Activity, Play } from 'lucide-react'
import { MobileNav } from './mobile-nav'

const navigation = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Players', href: '/players', icon: Users },
  { name: 'Teams', href: '/teams', icon: Trophy },
  { name: 'Simulator', href: '/simulator', icon: Calculator },
  { name: 'Transfers', href: '/transfers', icon: TrendingUp },
  { name: 'Captaincy', href: '/captaincy', icon: Target },
  { name: 'Prices', href: '/price-tracker', icon: DollarSign },
  { name: 'Compare', href: '/compare', icon: GitCompare },
  { name: 'Chips', href: '/chips', icon: Zap },
  { name: 'Stats', href: '/stats', icon: Activity },
  { name: 'Live', href: '/live', icon: Play },
]

export function Navbar() {
  const pathname = usePathname()

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-2">
                <Trophy className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">FPL Companion</span>
              </Link>
              <div className="hidden md:flex space-x-6">
                {navigation.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                        pathname === item.href
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
            <MobileNav />
          </div>
      </div>
    </nav>
  )
}
