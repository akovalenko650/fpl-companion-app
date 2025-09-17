'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrendingUp, TrendingDown, Star, Target, Users } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Prediction {
  id: number;
  name: string;
  position: string;
  price: number;
  form: number;
  selected_by: number;
  team_name: string;
  team_short: string;
  expected_points: number;
  confidence: number;
  factors: {
    fixture: number;
    form: number;
    xG: number;
    xA: number;
    minutes: number;
  };
}

interface PredictionsDashboardProps {
  gameweek?: number;
}

export function PredictionsDashboard({ gameweek = 1 }: PredictionsDashboardProps) {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [topPredictions, setTopPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [selectedGameweek, setSelectedGameweek] = useState<number>(gameweek);

  useEffect(() => {
    fetchPredictions();
  }, [selectedPosition, selectedGameweek]);

  const fetchPredictions = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        gameweek: selectedGameweek.toString(),
        limit: '50'
      });
      
      if (selectedPosition !== 'all') {
        params.append('position', selectedPosition);
      }

      const response = await fetch(`/api/predictions?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setPredictions(data.data);
      }
    } catch (error) {
      console.error('Error fetching predictions:', error);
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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatPrice = (price: number) => {
    return `£${price.toFixed(1)}M`;
  };

  const formatConfidence = (confidence: number) => {
    return `${Math.round(confidence * 100)}%`;
  };

  const calculateAveragePoints = () => {
    if (predictions.length === 0) return 0;
    const total = predictions.reduce((sum, p) => sum + p.expected_points, 0);
    return Math.round((total / predictions.length) * 100) / 100;
  };

  const getTopValuePicks = () => {
    return predictions
      .filter(p => p.price <= 8.0) // Under £8M
      .sort((a, b) => (b.expected_points / b.price) - (a.expected_points / a.price))
      .slice(0, 10);
  };

  const getFormTrendData = () => {
    // Mock data for form trends - replace with real data from API
    return [
      { gameweek: 'GW1', points: 6.2 },
      { gameweek: 'GW2', points: 5.8 },
      { gameweek: 'GW3', points: 7.1 },
      { gameweek: 'GW4', points: 6.5 },
      { gameweek: 'GW5', points: 7.3 }
    ];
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
          <h1 className="text-3xl font-bold">Predictions Dashboard</h1>
          <p className="text-muted-foreground">
            Expected points and confidence ratings for Gameweek {selectedGameweek}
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
            <CardTitle className="text-sm font-medium">Total Players</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{predictions.length}</div>
            <p className="text-xs text-muted-foreground">
              Available for selection
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Expected Points</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{calculateAveragePoints()}</div>
            <p className="text-xs text-muted-foreground">
              Per player this gameweek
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
              {predictions.filter(p => p.confidence >= 0.8).length}
            </div>
            <p className="text-xs text-muted-foreground">
              80%+ confidence rating
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Value Picks</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTopValuePicks().length}</div>
            <p className="text-xs text-muted-foreground">
              Under £8M with good value
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Predictions</TabsTrigger>
          <TabsTrigger value="top">Top Picks</TabsTrigger>
          <TabsTrigger value="value">Value Picks</TabsTrigger>
          <TabsTrigger value="trends">Form Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4">
            {predictions.map((player) => (
              <Card key={player.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                          {player.expected_points.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Expected</div>
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{player.name}</h3>
                          <Badge className={getPositionColor(player.position)}>
                            {player.position}
                          </Badge>
                          <Badge variant="outline">{player.team_short}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{formatPrice(player.price)}</span>
                          <span>Form: {player.form}</span>
                          <span>{player.selected_by}% owned</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-sm font-medium ${getConfidenceColor(player.confidence)}`}>
                        {formatConfidence(player.confidence)} confidence
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Based on {Object.keys(player.factors).length} factors
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="top" className="space-y-4">
          <div className="grid gap-4">
            {predictions.slice(0, 20).map((player) => (
              <Card key={player.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                          {player.expected_points.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">Expected</div>
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{player.name}</h3>
                          <Badge className={getPositionColor(player.position)}>
                            {player.position}
                          </Badge>
                          <Badge variant="outline">{player.team_short}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{formatPrice(player.price)}</span>
                          <span>Form: {player.form}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-sm font-medium ${getConfidenceColor(player.confidence)}`}>
                        {formatConfidence(player.confidence)}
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
            {getTopValuePicks().map((player) => (
              <Card key={player.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {(player.expected_points / player.price).toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground">Value Ratio</div>
                      </div>
                      
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{player.name}</h3>
                          <Badge className={getPositionColor(player.position)}>
                            {player.position}
                          </Badge>
                          <Badge variant="outline">{player.team_short}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{formatPrice(player.price)}</span>
                          <span>{player.expected_points.toFixed(1)} pts expected</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-medium text-green-600">
                        Great Value
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatConfidence(player.confidence)} confidence
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expected Points Trends</CardTitle>
              <CardDescription>
                Average expected points across all players over recent gameweeks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getFormTrendData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="gameweek" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="points" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

