'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Calculator, 
  TrendingUp, 
  Users, 
  Target, 
  Star,
  ArrowRight,
  Plus,
  Minus
} from 'lucide-react';

interface Player {
  id: number;
  name: string;
  position: string;
  price: number;
  team_name: string;
  expected_points: number;
  confidence: number;
}

interface SimulationResult {
  totalExpectedPoints: number;
  captainPoints: number;
  viceCaptainPoints: number;
  playerPredictions: Array<{
    playerId: number;
    expectedPoints: number;
    confidence: number;
  }>;
  teamSize: number;
}

interface WhatIfSimulatorProps {
  gameweek?: number;
}

export function WhatIfSimulator({ gameweek = 1 }: WhatIfSimulatorProps) {
  const [currentTeam, setCurrentTeam] = useState<number[]>([]);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedGameweek, setSelectedGameweek] = useState<number>(gameweek);
  const [captainId, setCaptainId] = useState<number | null>(null);
  const [viceCaptainId, setViceCaptainId] = useState<number | null>(null);
  const [budget, setBudget] = useState<number>(100);
  const [teamValue, setTeamValue] = useState<number>(0);

  const positionLimits = {
    GK: 2,
    DEF: 5,
    MID: 5,
    FWD: 3
  };

  useEffect(() => {
    fetchAvailablePlayers();
  }, [selectedGameweek]);

  useEffect(() => {
    calculateTeamValue();
    updatePositionCounts();
  }, [currentTeam, availablePlayers]);

  const fetchAvailablePlayers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/players?gameweek=${selectedGameweek}&limit=100`);
      const data = await response.json();
      
      if (data.success) {
        setAvailablePlayers(data.data);
      }
    } catch (error) {
      console.error('Error fetching players:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTeamValue = () => {
    const value = currentTeam.reduce((total, playerId) => {
      const player = availablePlayers.find(p => p.id === playerId);
      return total + (player?.price || 0);
    }, 0);
    setTeamValue(value);
  };

  const updatePositionCounts = () => {
    const counts = currentTeam.reduce((acc, playerId) => {
      const player = availablePlayers.find(p => p.id === playerId);
      if (player) {
        acc[player.position] = (acc[player.position] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    return counts;
  };

  const canAddPlayer = (player: Player) => {
    const positionCounts = updatePositionCounts();
    const currentCount = positionCounts[player.position] || 0;
    const limit = positionLimits[player.position as keyof typeof positionLimits];
    
    return currentCount < limit && teamValue + player.price <= budget;
  };

  const addPlayer = (player: Player) => {
    if (canAddPlayer(player) && !currentTeam.includes(player.id)) {
      setCurrentTeam([...currentTeam, player.id]);
    }
  };

  const removePlayer = (playerId: number) => {
    setCurrentTeam(currentTeam.filter(id => id !== playerId));
    
    if (captainId === playerId) {
      setCaptainId(null);
    }
    if (viceCaptainId === playerId) {
      setViceCaptainId(null);
    }
  };

  const simulateTeam = async () => {
    if (currentTeam.length === 0) return;

    try {
      setLoading(true);
      const response = await fetch('/api/predictions/simulate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          team: currentTeam,
          gameweek: selectedGameweek,
          captainId,
          viceCaptainId
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setSimulationResult(data.data);
      }
    } catch (error) {
      console.error('Error simulating team:', error);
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

  const getCurrentTeamPlayers = () => {
    return currentTeam.map(playerId => 
      availablePlayers.find(p => p.id === playerId)
    ).filter(Boolean) as Player[];
  };

  const getPositionCounts = () => {
    const players = getCurrentTeamPlayers();
    return players.reduce((acc, player) => {
      acc[player.position] = (acc[player.position] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  };

  const isValidTeam = () => {
    const counts = getPositionCounts();
    return (
      counts.GK === 2 &&
      counts.DEF >= 3 && counts.DEF <= 5 &&
      counts.MID >= 3 && counts.MID <= 5 &&
      counts.FWD >= 1 && counts.FWD <= 3 &&
      currentTeam.length === 15 &&
      teamValue <= budget
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">What-If Simulator</h1>
          <p className="text-muted-foreground">
            Build your team and see projected points for Gameweek {selectedGameweek}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Builder */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Builder
              </CardTitle>
              <CardDescription>
                Build your squad and see projected performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Budget and Team Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="budget">Budget (£M)</Label>
                  <Input
                    id="budget"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(parseFloat(e.target.value) || 100)}
                    min="80"
                    max="150"
                    step="0.5"
                  />
                </div>
                <div>
                  <Label>Team Value</Label>
                  <div className={`text-2xl font-bold ${teamValue > budget ? 'text-red-600' : 'text-green-600'}`}>
                    {formatPrice(teamValue)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatPrice(budget - teamValue)} remaining
                  </div>
                </div>
              </div>

              {/* Position Counts */}
              <div className="flex gap-2">
                {Object.entries(positionLimits).map(([position, limit]) => {
                  const current = getPositionCounts()[position] || 0;
                  return (
                    <Badge 
                      key={position} 
                      variant={current === limit ? "default" : "secondary"}
                      className={getPositionColor(position)}
                    >
                      {position}: {current}/{limit}
                    </Badge>
                  );
                })}
              </div>

              {/* Current Team */}
              <div className="space-y-2">
                <Label>Current Team ({currentTeam.length}/15)</Label>
                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                  {getCurrentTeamPlayers().map((player) => (
                    <div key={player.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <Badge className={getPositionColor(player.position)}>
                          {player.position}
                        </Badge>
                        <span className="font-medium">{player.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {player.team_name}
                        </span>
                        <span className="text-sm font-medium">
                          {formatPrice(player.price)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="text-sm">
                          {player.expected_points.toFixed(1)} pts
                        </div>
                        
                        {/* Captain/Vice Captain Selection */}
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant={captainId === player.id ? "default" : "outline"}
                            onClick={() => setCaptainId(captainId === player.id ? null : player.id)}
                          >
                            C
                          </Button>
                          <Button
                            size="sm"
                            variant={viceCaptainId === player.id ? "default" : "outline"}
                            onClick={() => setViceCaptainId(viceCaptainId === player.id ? null : player.id)}
                          >
                            VC
                          </Button>
                        </div>
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removePlayer(player.id)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulate Button */}
              <Button 
                onClick={simulateTeam} 
                disabled={!isValidTeam() || loading}
                className="w-full"
              >
                <Calculator className="h-4 w-4 mr-2" />
                {loading ? 'Simulating...' : 'Simulate Team'}
              </Button>
            </CardContent>
          </Card>

          {/* Available Players */}
          <Card>
            <CardHeader>
              <CardTitle>Available Players</CardTitle>
              <CardDescription>
                Click to add players to your team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="GK">GK</TabsTrigger>
                  <TabsTrigger value="DEF">DEF</TabsTrigger>
                  <TabsTrigger value="MID">MID</TabsTrigger>
                  <TabsTrigger value="FWD">FWD</TabsTrigger>
                </TabsList>

                {['all', 'GK', 'DEF', 'MID', 'FWD'].map(position => (
                  <TabsContent key={position} value={position}>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {availablePlayers
                        .filter(player => position === 'all' || player.position === position)
                        .sort((a, b) => b.expected_points - a.expected_points)
                        .map((player) => {
                          const canAdd = canAddPlayer(player);
                          const isInTeam = currentTeam.includes(player.id);
                          
                          return (
                            <div 
                              key={player.id} 
                              className={`flex items-center justify-between p-2 border rounded cursor-pointer transition-colors ${
                                isInTeam ? 'bg-muted' : canAdd ? 'hover:bg-muted/50' : 'opacity-50 cursor-not-allowed'
                              }`}
                              onClick={() => canAdd && !isInTeam && addPlayer(player)}
                            >
                              <div className="flex items-center gap-2">
                                <Badge className={getPositionColor(player.position)}>
                                  {player.position}
                                </Badge>
                                <span className="font-medium">{player.name}</span>
                                <span className="text-sm text-muted-foreground">
                                  {player.team_name}
                                </span>
                              </div>
                              
                              <div className="flex items-center gap-4">
                                <span className="font-medium">
                                  {formatPrice(player.price)}
                                </span>
                                <span className="text-sm">
                                  {player.expected_points.toFixed(1)} pts
                                </span>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={!canAdd || isInTeam}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (canAdd && !isInTeam) addPlayer(player);
                                  }}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Simulation Results */}
        <div className="space-y-4">
          {simulationResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Simulation Results
                </CardTitle>
                <CardDescription>
                  Projected performance for your team
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary">
                    {simulationResult.totalExpectedPoints.toFixed(1)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Total Expected Points
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Captain Bonus:</span>
                    <span className="text-sm font-medium">
                      +{simulationResult.captainPoints.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Vice Captain:</span>
                    <span className="text-sm font-medium">
                      +{simulationResult.viceCaptainPoints.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Team Size:</span>
                    <span className="text-sm font-medium">
                      {simulationResult.teamSize}/15
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium">Player Breakdown:</h4>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {simulationResult.playerPredictions.map((prediction) => {
                      const player = availablePlayers.find(p => p.id === prediction.playerId);
                      if (!player) return null;
                      
                      return (
                        <div key={prediction.playerId} className="flex justify-between text-sm">
                          <span>{player.name}</span>
                          <span>{prediction.expectedPoints.toFixed(1)} pts</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Team Validation */}
          <Card>
            <CardHeader>
              <CardTitle>Team Validation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className={`flex items-center gap-2 ${currentTeam.length === 15 ? 'text-green-600' : 'text-red-600'}`}>
                <div className={`w-2 h-2 rounded-full ${currentTeam.length === 15 ? 'bg-green-600' : 'bg-red-600'}`} />
                <span className="text-sm">
                  {currentTeam.length === 15 ? 'Complete squad' : `${15 - currentTeam.length} players needed`}
                </span>
              </div>
              
              <div className={`flex items-center gap-2 ${teamValue <= budget ? 'text-green-600' : 'text-red-600'}`}>
                <div className={`w-2 h-2 rounded-full ${teamValue <= budget ? 'bg-green-600' : 'bg-red-600'}`} />
                <span className="text-sm">
                  {teamValue <= budget ? 'Within budget' : 'Over budget'}
                </span>
              </div>
              
              <div className={`flex items-center gap-2 ${captainId ? 'text-green-600' : 'text-red-600'}`}>
                <div className={`w-2 h-2 rounded-full ${captainId ? 'bg-green-600' : 'bg-red-600'}`} />
                <span className="text-sm">
                  {captainId ? 'Captain selected' : 'Captain required'}
                </span>
              </div>
              
              <div className={`flex items-center gap-2 ${viceCaptainId ? 'text-green-600' : 'text-red-600'}`}>
                <div className={`w-2 h-2 rounded-full ${viceCaptainId ? 'bg-green-600' : 'bg-red-600'}`} />
                <span className="text-sm">
                  {viceCaptainId ? 'Vice Captain selected' : 'Vice Captain required'}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

