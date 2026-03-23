import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Maximize, Navigation } from 'lucide-react';

interface SeatPreference {
  preferredPosition: 'window' | 'aisle' | 'any';
  preferredSide: 'left' | 'right' | 'any';
  avoidLowerBerth: boolean;
  avoidUpperBerth: boolean;
}

interface SeatPreferencesSelectorProps {
  onSave?: (preferences: SeatPreference) => void;
  busType?: 'sleeper' | 'seater';
}

export const SeatPreferencesSelector: React.FC<SeatPreferencesSelectorProps> = ({
  onSave,
  busType = 'seater',
}) => {
  const [preferences, setPreferences] = useState<SeatPreference>({
    preferredPosition: 'any',
    preferredSide: 'any',
    avoidLowerBerth: false,
    avoidUpperBerth: false,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (onSave) {
      onSave(preferences);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setPreferences({
      preferredPosition: 'any',
      preferredSide: 'any',
      avoidLowerBerth: false,
      avoidUpperBerth: false,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Navigation className="h-5 w-5" />
          Seat Preferences
        </CardTitle>
        <CardDescription>
          Save your preferred seating to get better recommendations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Seat Position */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Preferred Seat Position</Label>
          <RadioGroup
            value={preferences.preferredPosition}
            onValueChange={(val: any) =>
              setPreferences({ ...preferences, preferredPosition: val })
            }
          >
            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="window" id="window" />
              <Label htmlFor="window" className="flex items-center gap-2 cursor-pointer flex-1">
                <Maximize className="w-4 h-4 text-blue-600" />
                <div>
                  <p className="font-medium">Window Seat</p>
                  <p className="text-xs text-gray-600">Better view, but less privacy</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="aisle" id="aisle" />
              <Label htmlFor="aisle" className="flex items-center gap-2 cursor-pointer flex-1">
                <Navigation className="w-4 h-4 text-green-600" />
                <div>
                  <p className="font-medium">Aisle Seat</p>
                  <p className="text-xs text-gray-600">Easy movement, easier restroom access</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="any" id="any" />
              <Label htmlFor="any" className="flex items-center gap-2 cursor-pointer flex-1">
                <div className="w-4 h-4 rounded border-2 border-gray-400"></div>
                <div>
                  <p className="font-medium">No Preference</p>
                  <p className="text-xs text-gray-600">Book any available seat</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Side Preference */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Preferred Side</Label>
          <RadioGroup
            value={preferences.preferredSide}
            onValueChange={(val: any) =>
              setPreferences({ ...preferences, preferredSide: val })
            }
          >
            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="left" id="left" />
              <Label htmlFor="left" className="flex items-center gap-2 cursor-pointer flex-1">
                <div>
                  <p className="font-medium">Left Side</p>
                  <p className="text-xs text-gray-600">Driver side on most roads</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="right" id="right" />
              <Label htmlFor="right" className="flex items-center gap-2 cursor-pointer flex-1">
                <div>
                  <p className="font-medium">Right Side</p>
                  <p className="text-xs text-gray-600">Passenger side on most roads</p>
                </div>
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
              <RadioGroupItem value="any" id="any-side" />
              <Label htmlFor="any-side" className="flex items-center gap-2 cursor-pointer flex-1">
                <div>
                  <p className="font-medium">No Preference</p>
                  <p className="text-xs text-gray-600">Any side is fine</p>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* Berth Preferences (for sleeper buses) */}
        {busType === 'sleeper' && (
          <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <Label className="text-base font-semibold">Berth Preferences</Label>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="avoid-lower"
                  checked={preferences.avoidLowerBerth}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, avoidLowerBerth: checked as boolean })
                  }
                />
                <Label htmlFor="avoid-lower" className="cursor-pointer">
                  Avoid Lower Berth
                  <p className="text-xs text-gray-600">More privacy, harder to reach</p>
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="avoid-upper"
                  checked={preferences.avoidUpperBerth}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, avoidUpperBerth: checked as boolean })
                  }
                />
                <Label htmlFor="avoid-upper" className="cursor-pointer">
                  Avoid Upper Berth
                  <p className="text-xs text-gray-600">Lower clearance, near ceiling</p>
                </Label>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-sm font-semibold mb-2">Your Preferences:</p>
          <ul className="text-xs space-y-1 text-gray-700">
            <li>
              • Position: <span className="font-medium">{preferences.preferredPosition}</span>
            </li>
            <li>
              • Side: <span className="font-medium">{preferences.preferredSide}</span>
            </li>
            {busType === 'sleeper' && (
              <>
                <li>
                  • Avoid Lower Berth:{' '}
                  <span className="font-medium">
                    {preferences.avoidLowerBerth ? 'Yes' : 'No'}
                  </span>
                </li>
                <li>
                  • Avoid Upper Berth:{' '}
                  <span className="font-medium">
                    {preferences.avoidUpperBerth ? 'Yes' : 'No'}
                  </span>
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button onClick={handleSave} className="flex-1">
            {saved ? '✓ Preferences Saved' : 'Save Preferences'}
          </Button>
          <Button onClick={handleReset} variant="outline" className="flex-1">
            Reset to Default
          </Button>
        </div>

        {/* Info */}
        <p className="text-xs text-gray-600 text-center">
          💡 Your preferences are saved to your profile and will be suggested for future bookings.
        </p>
      </CardContent>
    </Card>
  );
};
