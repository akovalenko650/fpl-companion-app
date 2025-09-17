'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Crown, 
  Target, 
  TrendingUp, 
  Star,
  AlertTriangle,
  CheckCircle,
  Users,
  BarChart3
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface CaptainRecommendation {
  id: number;
  player: {
    id: number;
    name: string;
    position: string;
    price: number;
    team_name: string;
    expected_points: number;
    confidence: number;
  };
  expectedPoints: number;
  confidence: number;
  reasoning: string[];
  rank: number;
}

interface CaptaincyOptimizerProps {
  gameweek?: number;
}

export function CaptaincyOptimizer({ gameweek = 1 }: CaptaincyOptimizerProps) {
  const [recommendations, setRecommendations] = useState<CaptainRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGameweek, setSelectedGameweek] = useState<number>(gameweek);
  const [selectedPlayer, setSelectedPlayer] = useState<CaptainRecommendation | null>(null);

  useEffect(() => {
    fetchRecommendations();
  }, [selectedGameweek]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/captaincy/recommendations?gameweek=${selectedGameweek}`);
      const data = await response.json();
      
      if (data.success) {
        setRecommendations(data.data);
        if (data.data.length > 0) {
          setSelectedPlayer(data.data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching captaincy recommendations:', error);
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

  const getTopCaptains = () => {
    return recommendations.slice(0, 5);
  };

  const getValueCaptains = () => {
    return recommendations
      .filter(r => r.player.price <= 10.0) // Under £10M
      .sort((a, b) => (b.expectedPoints / b.player.price) - (a.expectedPoints / a.player.price))
      .slice(0, 5);
  };

  const getSafeCaptains = () => {
    return recommendations
      .filter(r => r.confidence >= 0.8)
      .sort((a, b) => b.expectedPoints - a.expectedPoints)
      .slice(0, 5);
  };

  const getDifferentialCaptains = () => {
    return recommendations
      .filter(r => r.player.team_name && r.player.team_name.toLowerCase().includes('differential'))
      .sort((a, b) => b.expectedPoints - a.expectedPoints)
      .slice(0, 5);
  };

  const getCaptainHistory = () => {
    // Mock data for captain performance history
    return [
      { gameweek: 'GW1', captain: 'Salah', points: 16, rank: 1 },
      { gameweek: 'GW2', captain: 'Haaland', points: 14, rank: 2 },
      { gameweek: 'GW3', captain: 'Kane', points: 12, rank: 3 },
      { gameweek: 'GW4', captain: 'Salah', points: 18, rank: 1 },
      { gameweek: 'GW5', captain: 'Haaland', points: 20, rank: 1 }
    ];
  };

  const getExpectedPointsComparison = () => {
    return recommendations.slice(0, 8).map(rec => ({
      name: rec.player.name.split(' ')[0], // First name only
      expected: rec.expectedPoints,
      confidence: rec.confidence * 100
    }));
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
          <h1 className="text-3xl font-bold">Captaincy Optimizer</h1>
          <p className="text-muted-foreground">
            AI-powered captaincy recommendations for Gameweek {selectedGameweek}
          </p>
        </div>
        
        <div className="flex gap-2">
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
            <CardTitle className="text-sm font-medium">Top Captain</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.length > 0 ? recommendations[0].expectedPoints.toFixed(1) : '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">
              Expected points (doubled)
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
              Safe captain options
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Value Captains</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.filter(r => r.player.price <= 10.0).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Under £10M options
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Expected</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recommendations.length > 0 
                ? (recommendations.reduce((sum, r) => sum + r.expectedPoints, 0) / recommendations.length).toFixed(1)
                : '0.0'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Points across top 10
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Recommendations */}
        <div className="lg:col-span-2 space-y-4">
          <Tabs defaultValue="top" className="space-y-4">
            <TabsList>
              <TabsTrigger value="top">Top Picks</TabsTrigger>
              <TabsTrigger value="safe">Safe Options</TabsTrigger>
              <TabsTrigger value="value">Value Captains</TabsTrigger>
              <TabsTrigger value="differential">Differentials</TabsTrigger>
            </TabsList>

            <TabsContent value="top" className="space-y-4">
              <div className="grid gap-4">
                {getTopCaptains().map((recommendation, index) => (
                  <Card 
                    key={recommendation.id} 
                    className={`hover:shadow-md transition-shadow cursor-pointer ${
                      selectedPlayer?.id === recommendation.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedPlayer(recommendation)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-primary">
                              {index + 1}
                            </div>
                            <div className="text-xs text-muted-foreground">Rank</div>
                          </div>
                          
                          <div>
                            <div className="flex items-center space-x-2">
                              <Crown className="h-5 w-5 text-yellow-500" />
                              <h3 className="font-semibold text-lg">{recommendation.player.name}</h3>
                              <Badge className={getPositionColor(recommendation.player.position)}>
                                {recommendation.player.position}
                              </Badge>
                              <Badge variant="outline">{recommendation.player.team_name}</Badge>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <span>{formatPrice(recommendation.player.price)}</span>
                              <span>Form: {recommendation.player.form}</span>
                              <span>{recommendation.player.selected_by}% owned</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-3xl font-bold text-primary">
                            {recommendation.expectedPoints.toFixed(1)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Expected Points (2x)
                          </div>
                          <div className={`text-sm font-medium ${getConfidenceColor(recommendation.confidence)}`}>
                            {Math.round(recommendation.confidence * 100)}% confidence
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="safe" className="space-y-4">
              <div className="grid gap-4">
                {getSafeCaptains().map((recommendation) => (
                  <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <CheckCircle className="h-6 w-6 text-green-600" />
                          
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold">{recommendation.player.name}</h3>
                              <Badge className={getPositionColor(recommendation.player.position)}>
                                {recommendation.player.position}
                              </Badge>
                              <Badge variant="outline">{recommendation.player.team_name}</Badge>
                            </div>
                            <div className="text-sm text-green-600 font-medium">
                              ✅ High confidence, low risk option
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">
                            {recommendation.expectedPoints.toFixed(1)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Safe captain choice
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
                {getValueCaptains().map((recommendation) => {
                  const valueRatio = recommendation.expectedPoints / recommendation.player.price;
                  
                  return (
                    <Card key={recommendation.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-blue-600">
                                {valueRatio.toFixed(2)}
                              </div>
                              <div className="text-xs text-muted-foreground">Value Ratio</div>
                            </div>
                            
                            <div>
                              <div className="flex items-center space-x-2">
                                <h3 className="font-semibold">{recommendation.player.name}</h3>
                                <Badge className={getPositionColor(recommendation.player.position)}>
                                  {recommendation.player.position}
                                </Badge>
                                <Badge variant="outline">{recommendation.player.team_name}</Badge>
                              </div>
                              <div className="text-sm text-blue-600 font-medium">
                                💰 Great value captain option
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-2xl font-bold text-blue-600">
                              {recommendation.expectedPoints.toFixed(1)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {formatPrice(recommendation.player.price)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="differential" className="space-y-4">
              <div className="grid gap-4">
                {getDifferentialCaptains().map((recommendation) => (
                  <Card key={recommendation.id} className="hover:shadow-md transition-shadow border-purple-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <Users className="h-6 w-6 text-purple-600" />
                          
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold">{recommendation.player.name}</h3>
                              <Badge className={getPositionColor(recommendation.player.position)}>
                                {recommendation.player.position}
                              </Badge>
                              <Badge variant="outline">{recommendation.player.team_name}</Badge>
                            </div>
                            <div className="text-sm text-purple-600 font-medium">
                              🎯 Differential captain pick
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-purple-600">
                            {recommendation.expectedPoints.toFixed(1)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Low ownership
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

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Selected Captain Details */}
          {selectedPlayer && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  Captain Analysis
                </CardTitle>
                <CardDescription>
                  Detailed breakdown for {selectedPlayer.player.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary">
                    {selectedPlayer.expectedPoints.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Expected Points (with captain bonus)
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Base Expected Points:</span>
                    <span className="text-sm font-medium">
                      {(selectedPlayer.expectedPoints / 2).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Captain Bonus:</span>
                    <span className="text-sm font-medium">
                      +{(selectedPlayer.expectedPoints / 2).toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Confidence:</span>
                    <span className="text-sm font-medium">
                      {Math.round(selectedPlayer.confidence * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Price:</span>
                    <span className="text-sm font-medium">
                      {formatPrice(selectedPlayer.player.price)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Reasoning:</h4>
                  <ul className="space-y-1">
                    {selectedPlayer.reasoning.map((reason, index) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Captain Comparison Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Expected Points Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={getExpectedPointsComparison()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="expected" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Captain History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Captain Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={getCaptainHistory()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="gameweek" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="points" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

