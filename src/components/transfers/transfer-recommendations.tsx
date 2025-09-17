'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowRight, 
  DollarSign, 
  Target,
  AlertTriangle,
  CheckCircle,
  Star
} from 'lucide-react';

interface TransferRecommendation {
  id: number;
  playerOut: {
    id: number;
    name: string;
    position: string;
    price: number;
    team_name: string;
    expected_points: number;
  };
  playerIn: {
    id: number;
    name: string;
    position: string;
    price: number;
    team_name: string;
    expected_points: number;
  };
  expectedPointsGain: number;
  cost: number;
  reason: string;
  confidence: number;
}

interface TransferRecommendationsProps {
  gameweek?: number;
  budget?: number;
}

export function TransferRecommendations({ gameweek = 1, budget = 100 }: TransferRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<TransferRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGameweek, setSelectedGameweek] = useState<number>(gameweek);
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedBudget, setSelectedBudget] = useState<number>(budget);

  useEffect(() => {
    fetchRecommendations();
  }, [selectedGameweek, selectedPosition, selectedBudget]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        gameweek: selectedGameweek.toString(),
        budget: selectedBudget.toString()
      });
      
      if (selectedPosition !== 'all') {
        params.append('position', selectedPosition);
      }

      const response = await fetch(`/api/transfers/recommendations?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setRecommendations(data.data);
      }
    } catch (error) {
      console.error('Error fetching transfer recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'GK': return 'bg-green-100 text-green-800';
      case 'DEF': return 'bg-blue-100 text-blue-800';
      case 'MID': return 'bg-yellow-100 text-yellow-800';
      case 'FWD': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price: number) => {
    return `£${price.toFixed(1)}M`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceIcon = (confidence: number) => {
    if (confidence >= 0.8) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (confidence >= 0.6) return <Star className="h-4 w-4 text-yellow-600" />;
    return <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  const getTopRecommendations = () => {
    return recommendations
      .sort((a, b) => b.expectedPointsGain - a.expectedPointsGain)
      .slice(0, 10);
  };

  const getBudgetRecommendations = () => {
    return recommendations
      .filter(r => r.cost <= selectedBudget * 0.1) // Within 10% of budget
      .sort((a, b) => b.expectedPointsGain - a.expectedPointsGain);
  };

  const getValueRecommendations = () => {
    return recommendations
      .sort((a, b) => (b.expectedPointsGain / b.cost) - (a.expectedPointsGain / a.cost))
      .slice(0, 10);
  };

  const getUrgentRecommendations = () => {
    return recommendations
      .filter(r => r.reason.toLowerCase().includes('injury') || 
                   r.reason.toLowerCase().includes('suspended') ||
                   r.reason.toLowerCase().includes('rotation'))
      .sort((a, b) => b.expectedPointsGain - a.expectedPointsGain);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transfer Recommendations</h1>
          <p className="text-muted-foreground">
            AI-powered transfer suggestions for Gameweek {selectedGameweek}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedPosition} onValueChange={setSelectedPosition}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Position" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Positions</SelectItem>
              <SelectItem value="GK">Goalkeepers</SelectItem>
              <SelectItem value="DEF">Defenders</SelectItem>
              <SelectItem value="MID">Midfielders</SelectItem>
              <SelectItem value="FWD">Forwards</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedGameweek.toString()} onValueChange={(value) => setSelectedGameweek(parseInt(value))}>
            <SelectTrigger className="w-24">
              <SelectValue placeholder="GW" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 38 }, (_, i) => i + 1).map(gw => (
                <SelectItem key={gw} value={gw.toString()}>GW{gw}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recommendations</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recommendations.length}</div>
            <p className="text-xs text-muted-foreground">
              Available transfers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Points Gain</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.length > 0 
                ? (recommendations.reduce((sum, r) => sum + r.expectedPointsGain, 0) / recommendations.length).toFixed(1)
                : '0.0'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Expected improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Confidence</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.filter(r => r.confidence >= 0.8).length}
            </div>
            <p className="text-xs text-muted-foreground">
              80%+ confidence rating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Friendly</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.filter(r => r.cost <= selectedBudget * 0.1).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Within budget constraints
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="top" className="space-y-4">
        <TabsList>
          <TabsTrigger value="top">Top Recommendations</TabsTrigger>
          <TabsTrigger value="budget">Budget Options</TabsTrigger>
          <TabsTrigger value="value">Best Value</TabsTrigger>
          <TabsTrigger value="urgent">Urgent Transfers</TabsTrigger>
        </TabsList>

        <TabsContent value="top" className="space-y-4">
          <div className="grid gap-4">
            {getTopRecommendations().map((recommendation) => (
              <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getConfidenceIcon(recommendation.confidence)}
                      <span className="font-semibold">Recommendation #{recommendation.id}</span>
                      <Badge 
                        variant="outline" 
                        className={getConfidenceColor(recommendation.confidence)}
                      >
                        {Math.round(recommendation.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        +{recommendation.expectedPointsGain.toFixed(1)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expected Points Gain
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Player Out */}
                    <div className="flex-1">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Badge className={getPositionColor(recommendation.playerOut.position)}>
                            {recommendation.playerOut.position}
                          </Badge>
                          <span className="font-medium">{recommendation.playerOut.name}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {recommendation.playerOut.team_name}
                        </div>
                        <div className="text-sm font-medium">
                          {formatPrice(recommendation.playerOut.price)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {recommendation.playerOut.expected_points.toFixed(1)} pts expected
                        </div>
                      </div>
                    </div>

                    {/* Arrow */}
                    <div className="flex items-center justify-center mx-4">
                      <ArrowRight className="h-6 w-6 text-muted-foreground" />
                    </div>

                    {/* Player In */}
                    <div className="flex-1">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Badge className={getPositionColor(recommendation.playerIn.position)}>
                            {recommendation.playerIn.position}
                          </Badge>
                          <span className="font-medium">{recommendation.playerIn.name}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {recommendation.playerIn.team_name}
                        </div>
                        <div className="text-sm font-medium">
                          {formatPrice(recommendation.playerIn.price)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {recommendation.playerIn.expected_points.toFixed(1)} pts expected
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-muted rounded">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Transfer Cost:</span>
                      <span className="text-sm font-bold">
                        {recommendation.cost > 0 ? '+' : ''}{formatPrice(recommendation.cost)}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="font-medium">Reason:</span> {recommendation.reason}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          <div className="grid gap-4">
            {getBudgetRecommendations().map((recommendation) => (
              <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">
                          +{recommendation.expectedPointsGain.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Points Gain</div>
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{recommendation.playerOut.name}</span>
                          <Badge className={getPositionColor(recommendation.playerOut.position)}>
                            {recommendation.playerOut.position}
                          </Badge>
                          <ArrowRight className="h-4 w-4" />
                          <span className="font-medium">{recommendation.playerIn.name}</span>
                          <Badge className={getPositionColor(recommendation.playerIn.position)}>
                            {recommendation.playerIn.position}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{formatPrice(recommendation.playerOut.price)} → {formatPrice(recommendation.playerIn.price)}</span>
                          <span>Cost: {recommendation.cost > 0 ? '+' : ''}{formatPrice(recommendation.cost)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-sm font-medium ${getConfidenceColor(recommendation.confidence)}`}>
                        {Math.round(recommendation.confidence * 100)}% confidence
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Budget friendly
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="value" className="space-y-4">
          <div className="grid gap-4">
            {getValueRecommendations().map((recommendation) => {
              const valueRatio = recommendation.expectedPointsGain / Math.abs(recommendation.cost || 1);
              
              return (
                <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className="text-xl font-bold text-blue-600">
                            {valueRatio.toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground">Value Ratio</div>
                        </div>
                        
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{recommendation.playerOut.name}</span>
                            <ArrowRight className="h-4 w-4" />
                            <span className="font-medium">{recommendation.playerIn.name}</span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>+{recommendation.expectedPointsGain.toFixed(1)} pts</span>
                            <span>Cost: {formatPrice(recommendation.cost)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-medium text-blue-600">
                          Best Value
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round(recommendation.confidence * 100)}% confidence
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="urgent" className="space-y-4">
          <div className="grid gap-4">
            {getUrgentRecommendations().map((recommendation) => (
              <Card key={recommendation.id} className="hover:shadow-md transition-shadow border-orange-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <AlertTriangle className="h-6 w-6 text-orange-600" />
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{recommendation.playerOut.name}</span>
                          <Badge className={getPositionColor(recommendation.playerOut.position)}>
                            {recommendation.playerOut.position}
                          </Badge>
                          <ArrowRight className="h-4 w-4" />
                          <span className="font-medium">{recommendation.playerIn.name}</span>
                          <Badge className={getPositionColor(recommendation.playerIn.position)}>
                            {recommendation.playerIn.position}
                          </Badge>
                        </div>
                        <div className="text-sm text-orange-600 font-medium">
                          ⚠️ {recommendation.reason}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold text-orange-600">
                        +{recommendation.expectedPointsGain.toFixed(1)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Urgent transfer
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

