'use client';
import Image from 'next/image';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { livestockData as initialLivestockData, amuLogsData } from '@/lib/data';
import type { Livestock, AmuLog } from '@/lib/types';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';

type HealthStatus = 'All' | 'Healthy' | 'Sick' | 'Monitoring';

export default function LivestockPage() {
  const { toast } = useToast();
  const [livestockData, setLivestockData] =
    useState<Livestock[]>(initialLivestockData);
  const [activeTab, setActiveTab] = useState<HealthStatus>('All');
  const [filteredLivestock, setFilteredLivestock] =
    useState<Livestock[]>(livestockData);

  // State for modals
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<'add' | 'edit'>('add');
  const [selectedAnimal, setSelectedAnimal] = useState<Livestock | null>(null);
  const [isLogsDialogOpen, setIsLogsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (activeTab === 'All') {
      setFilteredLivestock(livestockData);
    } else {
      const filtered = livestockData.filter(
        (animal) => animal.healthStatus === activeTab
      );
      setFilteredLivestock(filtered);
    }
  }, [activeTab, livestockData]);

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

  const handleAddClick = () => {
    setSheetMode('add');
    setSelectedAnimal(null);
    setIsSheetOpen(true);
  };

  const handleEditClick = (animal: Livestock) => {
    setSheetMode('edit');
    setSelectedAnimal(animal);
    setIsSheetOpen(true);
  };

  const handleViewLogsClick = (animal: Livestock) => {
    setSelectedAnimal(animal);
    setIsLogsDialogOpen(true);
  };

  const handleDeleteClick = (animal: Livestock) => {
    setSelectedAnimal(animal);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!selectedAnimal) return;
    setLivestockData(livestockData.filter((a) => a.id !== selectedAnimal.id));
    toast({
      title: 'Animal Deleted',
      description: `${selectedAnimal.animalId} has been removed from the records.`,
    });
    setIsDeleteDialogOpen(false);
    setSelectedAnimal(null);
  };

  const handleSaveChanges = (formData: FormData) => {
    const newAnimalData: Partial<Livestock> = {
      breed: formData.get('breed') as string,
      age: Number(formData.get('age')),
      healthStatus: formData.get('status') as Livestock['healthStatus'],
    };

    if (sheetMode === 'add') {
      const newAnimal: Livestock = {
        id: `L-${Date.now()}`,
        animalId: `AUTO-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        photoUrl: 'https://picsum.photos/seed/10/64/64',
        photoHint: 'cow',
        ...newAnimalData,
      } as Livestock;
      setLivestockData([newAnimal, ...livestockData]);
      toast({
        title: 'Animal Added',
        description: `${newAnimal.animalId} has been added.`,
      });
    } else if (sheetMode === 'edit' && selectedAnimal) {
      setLivestockData(
        livestockData.map((a) =>
          a.id === selectedAnimal.id ? { ...a, ...newAnimalData } : a
        )
      );
      toast({
        title: 'Changes Saved',
        description: `Details for ${selectedAnimal.animalId} have been updated.`,
      });
    }

    setIsSheetOpen(false);
    setSelectedAnimal(null);
  };

  const animalLogs = selectedAnimal
    ? amuLogsData.filter((log) => log.animalId === selectedAnimal.animalId)
    : [];

  return (
    <>
      <Tabs
        defaultValue="All"
        onValueChange={(value) => setActiveTab(value as HealthStatus)}
      >
        <div className="flex items-center">
          <TabsList>
            <TabsTrigger value="All">All</TabsTrigger>
            <TabsTrigger value="Healthy">Healthy</TabsTrigger>
            <TabsTrigger value="Sick">Sick</TabsTrigger>
            <TabsTrigger value="Monitoring">Monitoring</TabsTrigger>
          </TabsList>
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" className="h-8 gap-1" onClick={handleAddClick}>
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Add Animal
              </span>
            </Button>
          </div>
        </div>
        <TabsContent value={activeTab}>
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
                  {filteredLivestock.map((animal) => (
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
                            <DropdownMenuItem
                              onClick={() => handleEditClick(animal)}
                            >
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleViewLogsClick(animal)}
                            >
                              View Logs
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeleteClick(animal)}
                            >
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
                Showing <strong>{filteredLivestock.length}</strong> of{' '}
                <strong>{livestockData.length}</strong> animals
              </div>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Sheet for Add/Edit */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent>
          <form
            action={(formData) => handleSaveChanges(formData)}
            className="flex flex-col h-full"
          >
            <SheetHeader>
              <SheetTitle>
                {sheetMode === 'edit' ? 'Edit Animal' : 'Add Animal'}
              </SheetTitle>
              <SheetDescription>
                {sheetMode === 'edit'
                  ? 'Update the details for this animal.'
                  : "Enter the details for the new animal. Click save when you're done."}
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-4 py-4 flex-1">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="animal-id" className="text-right">
                  Animal ID
                </Label>
                <Input
                  id="animal-id"
                  name="animal-id"
                  value={
                    selectedAnimal?.animalId ?? 'AUTO-GEN'
                  }
                  className="col-span-3"
                  disabled
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="breed" className="text-right">
                  Breed
                </Label>
                <Input
                  id="breed"
                  name="breed"
                  defaultValue={selectedAnimal?.breed}
                  placeholder="e.g., Holstein Friesian"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="age" className="text-right">
                  Age
                </Label>
                <Input
                  id="age"
                  name="age"
                  type="number"
                  defaultValue={selectedAnimal?.age}
                  placeholder="in years"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Health Status
                </Label>
                <Select
                  name="status"
                  defaultValue={selectedAnimal?.healthStatus}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Healthy">Healthy</SelectItem>
                    <SelectItem value="Sick">Sick</SelectItem>
                    <SelectItem value="Monitoring">Monitoring</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="picture" className="text-right">
                  Photo
                </Label>
                <Input id="picture" name="picture" type="file" className="col-span-3" />
              </div>
            </div>
            <SheetFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsSheetOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Dialog for View Logs */}
      <Dialog open={isLogsDialogOpen} onOpenChange={setIsLogsDialogOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>AMU Logs for {selectedAnimal?.animalId}</DialogTitle>
            <DialogDescription>
              Showing all antimicrobial usage history for this animal.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {animalLogs.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Drug</TableHead>
                    <TableHead>Dosage (ml)</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Purpose</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {animalLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.drugName}</TableCell>
                      <TableCell>{log.dosage}</TableCell>
                      <TableCell>
                        {format(parseISO(log.date), 'PPP')}
                      </TableCell>
                      <TableCell>{log.purpose}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-center text-muted-foreground">
                No AMU logs found for this animal.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsLogsDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Alert Dialog for Delete */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              record for animal{' '}
              <span className="font-semibold">{selectedAnimal?.animalId}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
