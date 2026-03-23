import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Edit2, Trash2, User } from 'lucide-react';

interface Passenger {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  idType: 'aadhar' | 'passport' | 'license' | 'voter_id';
  idNumber: string;
  email?: string;
  phone?: string;
  isPrimary?: boolean;
}

interface PassengerManagerProps {
  onPassengerSelect?: (passenger: Passenger) => void;
  onSavePassenger?: (passenger: Passenger) => void;
  onDeletePassenger?: (passengerId: string) => void;
}

export const PassengerManager: React.FC<PassengerManagerProps> = ({
  onPassengerSelect,
  onSavePassenger,
  onDeletePassenger,
}) => {
  const [passengers, setPassengers] = useState<Passenger[]>([
    {
      id: '1',
      name: 'John Doe',
      age: 30,
      gender: 'male',
      idType: 'passport',
      idNumber: 'A123456789',
      email: 'john@example.com',
      phone: '+91-9876543210',
      isPrimary: true,
    },
    {
      id: '2',
      name: 'Jane Smith',
      age: 28,
      gender: 'female',
      idType: 'aadhar',
      idNumber: '1234 5678 9012',
      email: 'jane@example.com',
      phone: '+91-9876543211',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Passenger>({
    id: '',
    name: '',
    age: 18,
    gender: 'male',
    idType: 'aadhar',
    idNumber: '',
    email: '',
    phone: '',
    isPrimary: false,
  });

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({
      id: Date.now().toString(),
      name: '',
      age: 18,
      gender: 'male',
      idType: 'aadhar',
      idNumber: '',
      email: '',
      phone: '',
      isPrimary: false,
    });
    setShowForm(true);
  };

  const handleEdit = (passenger: Passenger) => {
    setEditingId(passenger.id);
    setFormData(passenger);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.idNumber) {
      alert('Please fill in all required fields');
      return;
    }

    if (editingId) {
      // Update existing
      setPassengers(
        passengers.map((p) =>
          p.id === editingId
            ? formData
            : p.isPrimary && formData.isPrimary
              ? { ...p, isPrimary: false }
              : p
        )
      );
    } else {
      // Add new
      setPassengers([
        ...passengers,
        {
          ...formData,
          id: Date.now().toString(),
        },
      ]);
    }

    if (onSavePassenger) {
      onSavePassenger(formData);
    }

    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this passenger?')) {
      setPassengers(passengers.filter((p) => p.id !== id));
      if (onDeletePassenger) {
        onDeletePassenger(id);
      }
    }
  };

  const handleSetPrimary = (id: string) => {
    setPassengers(
      passengers.map((p) => ({
        ...p,
        isPrimary: p.id === id,
      }))
    );
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Passenger Profiles
              </CardTitle>
              <CardDescription>Manage saved passenger details for quick bookings</CardDescription>
            </div>
            {!showForm && (
              <Button onClick={handleAddNew} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Passenger
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Form */}
      {showForm && (
        <Card className="border-blue-300 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-lg">
              {editingId ? 'Edit Passenger' : 'Add New Passenger'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name" className="font-semibold">
                  Full Name *
                </Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              {/* Age */}
              <div className="space-y-2">
                <Label htmlFor="age" className="font-semibold">
                  Age *
                </Label>
                <Input
                  id="age"
                  type="number"
                  min="1"
                  max="120"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label htmlFor="gender" className="font-semibold">
                  Gender *
                </Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, gender: value })
                  }
                >
                  <SelectTrigger id="gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* ID Type */}
              <div className="space-y-2">
                <Label htmlFor="id-type" className="font-semibold">
                  ID Type *
                </Label>
                <Select
                  value={formData.idType}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, idType: value })
                  }
                >
                  <SelectTrigger id="id-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aadhar">Aadhar</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="license">Driving License</SelectItem>
                    <SelectItem value="voter_id">Voter ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* ID Number */}
              <div className="space-y-2">
                <Label htmlFor="id-number" className="font-semibold">
                  ID Number *
                </Label>
                <Input
                  id="id-number"
                  placeholder="1234 5678 9012"
                  value={formData.idNumber}
                  onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="font-semibold">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-semibold">
                  Phone
                </Label>
                <Input
                  id="phone"
                  placeholder="+91-9876543210"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            {/* Primary Checkbox */}
            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="primary"
                checked={formData.isPrimary || false}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, isPrimary: checked as boolean })
                }
              />
              <Label htmlFor="primary" className="cursor-pointer">
                Set as Primary Passenger (auto-filled in bookings)
              </Label>
            </div>

            {/* Buttons */}
            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} className="flex-1">
                {editingId ? 'Update Passenger' : 'Add Passenger'}
              </Button>
              <Button onClick={handleCancel} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Passengers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {passengers.map((passenger) => (
          <Card key={passenger.id} className={passenger.isPrimary ? 'border-green-500 border-2' : ''}>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {/* Name and Badge */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{passenger.name}</h3>
                    <p className="text-sm text-gray-600">
                      {passenger.age} years • {passenger.gender.charAt(0).toUpperCase() + passenger.gender.slice(1)}
                    </p>
                  </div>
                  {passenger.isPrimary && (
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      Primary
                    </span>
                  )}
                </div>

                {/* ID Details */}
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 uppercase">
                    {passenger.idType.replace('_', ' ')}
                  </p>
                  <p className="font-mono font-semibold">{passenger.idNumber}</p>
                </div>

                {/* Contact */}
                {(passenger.email || passenger.phone) && (
                  <div className="text-sm space-y-1">
                    {passenger.email && (
                      <p className="text-gray-700">
                        <span className="text-gray-600">📧</span> {passenger.email}
                      </p>
                    )}
                    {passenger.phone && (
                      <p className="text-gray-700">
                        <span className="text-gray-600">📱</span> {passenger.phone}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-3">
                  <Button
                    onClick={() => onPassengerSelect?.(passenger)}
                    variant="outline"
                    className="flex-1 text-xs"
                  >
                    Use for Booking
                  </Button>
                  <Button
                    onClick={() => handleEdit(passenger)}
                    variant="ghost"
                    size="sm"
                    className="px-2"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(passenger.id)}
                    variant="ghost"
                    size="sm"
                    className="px-2 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Set Primary Button */}
                {!passenger.isPrimary && (
                  <Button
                    onClick={() => handleSetPrimary(passenger.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Set as Primary
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {passengers.length === 0 && !showForm && (
        <Card className="border-dashed">
          <CardContent className="pt-12 pb-12 text-center">
            <User className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 mb-4">No passengers saved yet</p>
            <Button onClick={handleAddNew} variant="outline">
              Add Your First Passenger
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
