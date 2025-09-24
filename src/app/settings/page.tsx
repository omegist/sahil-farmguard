'use client';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { userData as initialUserData } from '@/lib/data';
import type { User, Farm } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function SettingsPage() {
    const { toast } = useToast();
    const [userData, setUserData] = useState<User>(initialUserData);
    const [isAddFarmDialogOpen, setIsAddFarmDialogOpen] = useState(false);
    const farmNameRef = useRef<HTMLInputElement>(null);
    const [farmType, setFarmType] = useState<Farm['farmType'] | ''>('');
    const [selectedFarmId, setSelectedFarmId] = useState(userData.farms[0]?.id || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast({
            title: 'Settings Saved',
            description: 'Your profile and notification settings have been updated.',
        });
    }

    const handleAddFarm = () => {
        const newFarmName = farmNameRef.current?.value;
        if (!newFarmName || !farmType) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please provide a farm name and select a farm type.',
            });
            return;
        }

        const newFarm: Farm = {
            id: `FARM-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            name: newFarmName,
            farmType: farmType as Farm['farmType'],
        };
        
        const updatedFarms = [...userData.farms, newFarm];
        setUserData(prev => ({ ...prev, farms: updatedFarms }));
        setSelectedFarmId(newFarm.id);
        
        setIsAddFarmDialogOpen(false);
        setFarmType('');

        toast({
            title: 'Farm Added',
            description: 'The new farm has been added to your profile.',
        });
    }

  return (
    <>
    <form onSubmit={handleSubmit} className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Manage your personal and farm information.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue={userData.name} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue={userData.email} />
            </div>
          </div>
            <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label>Role</Label>
                    <Input value={userData.role} disabled />
                </div>
                <div className="grid gap-2">
                    <Label>Joining Date</Label>
                    <Input value={format(new Date(userData.joiningDate), 'PPP')} disabled />
                </div>
            </div>
          <div className="grid gap-2">
              <Label htmlFor="farm-select">Your Farms</Label>
               <Select value={selectedFarmId} onValueChange={setSelectedFarmId}>
                <SelectTrigger id="farm-select">
                  <SelectValue placeholder="Select a farm" />
                </SelectTrigger>
                <SelectContent>
                  {userData.farms.map((farm) => (
                    <SelectItem key={farm.id} value={farm.id}>
                      {farm.name} ({farm.farmType})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4 flex justify-between items-center">
          <Button type="submit">Save Profile</Button>
          <Dialog open={isAddFarmDialogOpen} onOpenChange={setIsAddFarmDialogOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Farm
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New Farm</DialogTitle>
                    <DialogDescription>
                        Enter the details for your new farm.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="farm-name" className="text-right">
                            Farm Name
                        </Label>
                        <Input id="farm-name" placeholder="e.g., Sunny Meadows" className="col-span-3" ref={farmNameRef} />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="farm-type" className="text-right">
                            Farm Type
                        </Label>
                         <Select onValueChange={(value) => setFarmType(value as Farm['farmType'])}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select farm type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Dairy">Dairy</SelectItem>
                                <SelectItem value="Poultry">Poultry</SelectItem>
                                <SelectItem value="Organic">Organic</SelectItem>
                                <SelectItem value="Mixed">Mixed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddFarmDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddFarm}>Add Farm</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Choose how you want to be notified about important events.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="flex items-center space-x-2">
            <Checkbox id="email-notifications" defaultChecked={userData.notifications.email}/>
            <label
              htmlFor="email-notifications"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Email Notifications
            </label>
          </div>
          <div className="space-y-4 pl-6">
            <div className="flex items-center space-x-2">
              <Checkbox id="mrl-alerts" defaultChecked={userData.notifications.mrlAlerts} />
              <label
                htmlFor="mrl-alerts"
                className="text-sm font-medium leading-none"
              >
                Smart MRL Alerts
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="amu-summaries" defaultChecked={userData.notifications.amuSummaries} />
              <label
                htmlFor="amu-summaries"
                className="text-sm font-medium leading-none"
              >
                Weekly AMU Summaries
              </label>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox id="push-notifications" defaultChecked={userData.notifications.push} />
            <label
              htmlFor="push-notifications"
              className="text-sm font-medium leading-none"
            >
              Push Notifications
            </label>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit">Save Notifications</Button>
        </CardFooter>
      </Card>
    </form>
    </>
  );
}