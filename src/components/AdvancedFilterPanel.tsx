import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Filter, X } from 'lucide-react';

interface FilterOptions {
  priceRange: {
    min: number;
    max: number;
  };
  departureTime: {
    from: string;
    to: string;
  };
  busTypes: string[];
  minRating: number;
  amenities: string[];
  sortBy: 'price' | 'duration' | 'rating' | 'departure';
}

interface AdvancedFilterPanelProps {
  onFilter: (filters: FilterOptions) => void;
  maxPrice: number;
}

export const AdvancedFilterPanel: React.FC<AdvancedFilterPanelProps> = ({
  onFilter,
  maxPrice = 2000,
}) => {
  const [filters, setFilters] = useState<FilterOptions>({
    priceRange: { min: 0, max: maxPrice },
    departureTime: { from: '00:00', to: '23:59' },
    busTypes: [],
    minRating: 0,
    amenities: [],
    sortBy: 'price',
  });

  const busTypes = [
    { id: 'ac', label: 'AC' },
    { id: 'nonac', label: 'Non-AC' },
    { id: 'sleeper', label: 'Sleeper' },
    { id: 'seater', label: 'Seater' },
  ];

  const amenitiesList = [
    { id: 'wifi', label: 'WiFi' },
    { id: 'charging', label: 'Charging Ports' },
    { id: 'blanket', label: 'Blanket' },
    { id: 'pillow', label: 'Pillow' },
    { id: 'meals', label: 'Meals' },
    { id: 'onboard_toilet', label: 'Onboard Toilet' },
  ];

  const handlePriceChange = (value: number[]) => {
    setFilters({
      ...filters,
      priceRange: { min: value[0], max: value[1] },
    });
  };

  const handleBusTypeChange = (type: string, checked: boolean) => {
    setFilters({
      ...filters,
      busTypes: checked
        ? [...filters.busTypes, type]
        : filters.busTypes.filter((t) => t !== type),
    });
  };

  const handleAmenityChange = (amenity: string, checked: boolean) => {
    setFilters({
      ...filters,
      amenities: checked
        ? [...filters.amenities, amenity]
        : filters.amenities.filter((a) => a !== amenity),
    });
  };

  const handleApplyFilters = () => {
    onFilter(filters);
  };

  const handleReset = () => {
    const reset: FilterOptions = {
      priceRange: { min: 0, max: maxPrice },
      departureTime: { from: '00:00', to: '23:59' },
      busTypes: [],
      minRating: 0,
      amenities: [],
      sortBy: 'price',
    };
    setFilters(reset);
    onFilter(reset);
  };

  const activeFilterCount =
    filters.busTypes.length + filters.amenities.length + (filters.minRating > 0 ? 1 : 0);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Advanced Filters
            </CardTitle>
            <CardDescription>Narrow down your search results</CardDescription>
          </div>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {activeFilterCount} active
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Price Range */}
        <div className="space-y-3">
          <label className="text-sm font-medium">
            Price Range: ₹{filters.priceRange.min} - ₹{filters.priceRange.max}
          </label>
          <Slider
            min={0}
            max={maxPrice}
            step={50}
            value={[filters.priceRange.min, filters.priceRange.max]}
            onValueChange={handlePriceChange}
            className="w-full"
          />
        </div>

        {/* Departure Time */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Departure Time</label>
          <div className="flex gap-2">
            <Select value={filters.departureTime.from} onValueChange={(value) => {
              setFilters({ ...filters, departureTime: { ...filters.departureTime, from: value } });
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => {
                  const hour = i.toString().padStart(2, '0');
                  return (
                    <SelectItem key={hour} value={`${hour}:00`}>
                      {hour}:00
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <span className="text-sm text-gray-500 self-center">to</span>
            <Select value={filters.departureTime.to} onValueChange={(value) => {
              setFilters({ ...filters, departureTime: { ...filters.departureTime, to: value } });
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => {
                  const hour = i.toString().padStart(2, '0');
                  return (
                    <SelectItem key={hour} value={`${hour}:59`}>
                      {hour}:59
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Bus Types */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Bus Type</label>
          <div className="space-y-2">
            {busTypes.map((type) => (
              <div key={type.id} className="flex items-center gap-2">
                <Checkbox
                  id={type.id}
                  checked={filters.busTypes.includes(type.id)}
                  onCheckedChange={(checked) => handleBusTypeChange(type.id, checked as boolean)}
                />
                <label htmlFor={type.id} className="text-sm cursor-pointer">
                  {type.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Rating Filter */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Minimum Rating</label>
          <Select value={filters.minRating.toString()} onValueChange={(value) => {
            setFilters({ ...filters, minRating: parseFloat(value) });
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">All Ratings</SelectItem>
              <SelectItem value="3">3+ Stars</SelectItem>
              <SelectItem value="3.5">3.5+ Stars</SelectItem>
              <SelectItem value="4">4+ Stars</SelectItem>
              <SelectItem value="4.5">4.5+ Stars</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Amenities */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Amenities</label>
          <div className="space-y-2">
            {amenitiesList.map((amenity) => (
              <div key={amenity.id} className="flex items-center gap-2">
                <Checkbox
                  id={amenity.id}
                  checked={filters.amenities.includes(amenity.id)}
                  onCheckedChange={(checked) => handleAmenityChange(amenity.id, checked as boolean)}
                />
                <label htmlFor={amenity.id} className="text-sm cursor-pointer">
                  {amenity.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-3">
          <label className="text-sm font-medium">Sort By</label>
          <Select value={filters.sortBy} onValueChange={(value: any) => {
            setFilters({ ...filters, sortBy: value });
          }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price">Price (Low to High)</SelectItem>
              <SelectItem value="duration">Duration (Short to Long)</SelectItem>
              <SelectItem value="rating">Rating (High to Low)</SelectItem>
              <SelectItem value="departure">Departure Time</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4">
          <Button onClick={handleApplyFilters} className="flex-1">
            Apply Filters
          </Button>
          <Button
            onClick={handleReset}
            variant="outline"
            className="flex-1 gap-2"
          >
            <X className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
