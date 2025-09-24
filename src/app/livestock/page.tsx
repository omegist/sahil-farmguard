'use client';
import Image from 'next/image';
import {
  File,
  ListFilter,
  MoreHorizontal,
  PlusCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { livestockData } from '@/lib/data';
import type { Livestock } from '@/lib/types';
import { useState, useEffect } from 'react';

type HealthStatus = 'All' | 'Healthy' | 'Sick' | 'Monitoring';

export default function LivestockPage() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<HealthStatus>('All');
  const [filteredLivestock, setFilteredLivestock] = useState<Livestock[]>(livestockData);

  useEffect(() => {
    if (activeTab === 'All') {
      setFilteredLivestock(livestockData);
    } else {
      const filtered = livestockData.filter(
        (animal) => animal.healthStatus === activeTab
      );
      setFilteredLivestock(filtered);
    }
  }, [activeTab]);
  
  const getBadgeVariant = (status: Livestock['healthStatus']) => {
    switch (status) {
      case 'Healthy':
        return 'default';
      case 'Sick':
        return 'destructive';
      case 'Monitoring':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const renderTableContent = (data: Livestock[]) => (
     <Card>
          <CardHeader>
            <CardTitle>Livestock</CardTitle>
            <CardDescription>
              Manage your livestock and view their details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="hidden w-[100px] sm:table-cell">
                    <span className="sr-only">Image</span>
                  </TableHead>
                  <TableHead>Animal ID</TableHead>
                  <TableHead>Health Status</TableHead>
                  <TableHead>Breed</TableHead>
                  <TableHead className="hidden md:table-cell">Age</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((animal) => (
                  <TableRow key={animal.id}>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt="Animal image"
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={animal.photoUrl}
                        width="64"
                        data-ai-hint={animal.photoHint}
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {animal.animalId}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getBadgeVariant(animal.healthStatus)}>
                        {animal.healthStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>{animal.breed}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {animal.age} years
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            aria-haspopup="true"
                            size="icon"
                            variant="ghost"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem>View Logs</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
            <div className="text-xs text-muted-foreground">
              Showing <strong>{data.length}</strong> of <strong>{livestockData.length}</strong> animals
            </div>
          </CardFooter>
        </Card>
  );

  return (
    <Tabs defaultValue="All" onValueChange={(value) => setActiveTab(value as HealthStatus)}>
      <div className="flex items-center">
        <TabsList>
          <TabsTrigger value="All">All</TabsTrigger>
          <TabsTrigger value="Healthy">Healthy</TabsTrigger>
          <TabsTrigger value="Sick">Sick</TabsTrigger>
          <TabsTrigger value="Monitoring">Monitoring</TabsTrigger>
        </TabsList>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8 gap-1">
                <ListFilter className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Filter
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuItem>Breed</DropdownMenuItem>
              <DropdownMenuItem>Age</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="outline" className="h-8 gap-1">
            <File className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Export
            </span>
          </Button>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button size="sm" className="h-8 gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Animal
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Add Animal</SheetTitle>
                <SheetDescription>
                  Enter the details for the new animal. Click save when you're done.
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="animal-id" className="text-right">
                    Animal ID
                  </Label>
                  <Input id="animal-id" value="AUTO-GEN" className="col-span-3" disabled />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="breed" className="text-right">
                    Breed
                  </Label>
                  <Input id="breed" placeholder="e.g., Holstein Friesian" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="age" className="text-right">
                    Age
                  </Label>
                  <Input id="age" type="number" placeholder="in years" className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="status" className="text-right">
                    Health Status
                  </Label>
                  <Select>
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="healthy">Healthy</SelectItem>
                      <SelectItem value="sick">Sick</SelectItem>
                      <SelectItem value="monitoring">Monitoring</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="picture" className="text-right">
                    Photo
                  </Label>
                   <Input id="picture" type="file" className="col-span-3" />
                </div>
              </div>
              <SheetFooter>
                <Button variant="outline" onClick={() => setIsSheetOpen(false)}>Cancel</Button>
                <Button type="submit" onClick={() => setIsSheetOpen(false)}>Save Changes</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </div>
        <TabsContent value={activeTab}>
            {renderTableContent(filteredLivestock)}
        </TabsContent>
    </Tabs>
  );
}
