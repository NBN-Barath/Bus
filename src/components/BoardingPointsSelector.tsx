import React, { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface BoardingPoint {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance: number; // km from route start
}

interface BoardingPointsSelectorProps {
  routeId: number;
  onBoardingPointChange: (point: BoardingPoint) => void;
  onDroppingPointChange: (point: BoardingPoint) => void;
  basePrice: number;
  totalRouteDistance: number;
}

export const BoardingPointsSelector: React.FC<BoardingPointsSelectorProps> = ({
  routeId,
  onBoardingPointChange,
  onDroppingPointChange,
  basePrice,
  totalRouteDistance,
}) => {
  const [boardingPoints, setBoardingPoints] = useState<BoardingPoint[]>([]);
  const [droppingPoints, setDroppingPoints] = useState<BoardingPoint[]>([]);
  const [selectedBoarding, setSelectedBoarding] = useState<BoardingPoint | null>(null);
  const [selectedDropping, setSelectedDropping] = useState<BoardingPoint | null>(null);

  useEffect(() => {
    // Mock data - would fetch from API
    const mockPoints: BoardingPoint[] = [
      {
        id: 1,
        name: 'Chennai Central',
        address: 'Central Railway Station',
        latitude: 13.0827,
        longitude: 80.2707,
        distance: 0,
      },
      {
        id: 2,
        name: 'Tambaram',
        address: 'Tambaram Railway Station',
        latitude: 12.9102,
        longitude: 80.1431,
        distance: 45,
      },
      {
        id: 3,
        name: 'Chengalpattu',
        address: 'Main Road, Chengalpattu',
        latitude: 12.6753,
        longitude: 80.1963,
        distance: 65,
      },
      {
        id: 4,
        name: 'Koyambedu',
        address: 'Koyambedu Bus Stand',
        latitude: 13.0427,
        longitude: 80.2067,
        distance: 10,
      },
    ];

    setBoardingPoints(mockPoints);
    setDroppingPoints(mockPoints);
  }, [routeId]);

  const calculateFare = (boardingDistance: number, droppingDistance: number) => {
    const distance = Math.abs(droppingDistance - boardingDistance);
    return Math.round((basePrice * distance) / totalRouteDistance);
  };

  const handleBoardingChange = (pointId: string) => {
    const point = boardingPoints.find((p) => p.id === parseInt(pointId));
    if (point) {
      setSelectedBoarding(point);
      onBoardingPointChange(point);
    }
  };

  const handleDroppingChange = (pointId: string) => {
    const point = droppingPoints.find((p) => p.id === parseInt(pointId));
    if (point) {
      setSelectedDropping(point);
      onDroppingPointChange(point);
    }
  };

  const fare =
    selectedBoarding && selectedDropping
      ? calculateFare(selectedBoarding.distance, selectedDropping.distance)
      : basePrice;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Select Boarding & Dropping Points
        </CardTitle>
        <CardDescription>Choose your pickup and dropoff locations</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Boarding Point */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Boarding Point</label>
          <Select value={selectedBoarding?.id.toString() || ''} onValueChange={handleBoardingChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select boarding point" />
            </SelectTrigger>
            <SelectContent>
              {boardingPoints.map((point) => (
                <SelectItem key={point.id} value={point.id.toString()}>
                  <div className="flex flex-col">
                    <span className="font-medium">{point.name}</span>
                    <span className="text-xs text-gray-500">{point.address}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Dropping Point */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Dropping Point</label>
          <Select value={selectedDropping?.id.toString() || ''} onValueChange={handleDroppingChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select dropping point" />
            </SelectTrigger>
            <SelectContent>
              {droppingPoints.map((point) => (
                <SelectItem key={point.id} value={point.id.toString()}>
                  <div className="flex flex-col">
                    <span className="font-medium">{point.name}</span>
                    <span className="text-xs text-gray-500">{point.address}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Fare Information */}
        {selectedBoarding && selectedDropping && (
          <div className="rounded-lg bg-blue-50 p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">From: {selectedBoarding.name}</p>
                <p className="text-sm text-gray-600">To: {selectedDropping.name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600">Fare</p>
                <p className="text-2xl font-bold text-blue-600">₹{fare}</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Distance: {Math.abs(selectedDropping.distance - selectedBoarding.distance)} km
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
