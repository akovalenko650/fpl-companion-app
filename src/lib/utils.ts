import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return `£${(price / 10).toFixed(1)}m`
}

export function formatPoints(points: number): string {
  return points.toFixed(1)
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

export function getPositionColor(position: string): string {
  switch (position) {
    case 'GK':
      return 'bg-green-100 text-green-800'
    case 'DEF':
      return 'bg-blue-100 text-blue-800'
    case 'MID':
      return 'bg-yellow-100 text-yellow-800'
    case 'FWD':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export function getDifficultyColor(difficulty: number): string {
  if (difficulty <= 2) return 'text-green-600'
  if (difficulty <= 3) return 'text-yellow-600'
  return 'text-red-600'
}

export function calculateForm(points: number[]): number {
  if (points.length === 0) return 0
  const recentPoints = points.slice(-5) // Last 5 games
  return recentPoints.reduce((sum, pts) => sum + pts, 0) / recentPoints.length
}
