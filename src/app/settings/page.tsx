'use client';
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
import { userData } from '@/lib/data';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function SettingsPage() {
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        toast({
            title: 'Settings Saved',
            description: 'Your profile and notification settings have been updated.',
        });
    }
  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Manage your personal and farm information.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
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
          <div className="grid gap-2">
              <Label htmlFor="farm-select">Your Farms</Label>
               <Select defaultValue={userData.farms[0]?.id}>
                <SelectTrigger id="farm-select">
                  <SelectValue placeholder="Select a farm" />
                </SelectTrigger>
                <SelectContent>
                  {userData.farms.map((farm) => (
                    <SelectItem key={farm.id} value={farm.id}>
                      {farm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit">Save Profile</Button>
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
            <Checkbox id="push-notifications" defaultChecked={userData.notifications.push} disabled/>
            <label
              htmlFor="push-notifications"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
            >
              Push Notifications (coming soon)
            </label>
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit">Save Notifications</Button>
        </CardFooter>
      </Card>
    </form>
  );
}
