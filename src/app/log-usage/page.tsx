'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import {
  Camera,
  Calendar as CalendarIcon,
  Loader2,
  Mic,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { livestockData } from '@/lib/data';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { scanPrescription } from '@/ai/flows/ai-prescription-scanner';
import { voiceToTextInput } from '@/ai/flows/voice-to-text-input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const logUsageSchema = z.object({
  animalId: z.string().min(1, { message: 'Please select an animal.' }),
  drugName: z.string().min(2, { message: 'Drug name is required.' }),
  dosage: z.coerce.number().min(0.1, { message: 'Dosage must be positive.' }),
  date: z.date({ required_error: 'A date of administration is required.' }),
  vetName: z.string().min(2, { message: "Veterinarian's name is required." }),
  purpose: z.string().min(5, { message: 'Purpose is required.' }),
});

type LogUsageFormValues = z.infer<typeof logUsageSchema>;

export default function LogUsagePage() {
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isScanDialogOpen, setIsScanDialogOpen] = useState(false);

  const form = useForm<LogUsageFormValues>({
    resolver: zodResolver(logUsageSchema),
    defaultValues: {
      animalId: '',
      drugName: '',
      dosage: 0,
      vetName: '',
      purpose: '',
    },
  });

  const handleScanPrescription = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setIsScanDialogOpen(false);
    toast({
      title: 'Scanning Prescription...',
      description: 'The AI is analyzing the image. Please wait.',
    });

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Image = reader.result as string;
        const result = await scanPrescription({ prescriptionImage: base64Image });
        form.setValue('drugName', result.drugName);
        form.setValue('dosage', parseFloat(result.dosage) || 0);
        form.setValue('vetName', result.vetInfo);
        toast({
          title: 'Scan Complete!',
          description: 'The form has been pre-filled with the scanned data.',
        });
      };
    } catch (error) {
      console.error('Error scanning prescription:', error);
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: 'Could not extract information from the image.',
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleVoiceInput = async () => {
    setIsListening(true);
    toast({
      title: 'Listening...',
      description: 'Speak now to log drug usage. (This is a simulation)',
    });

    // Simulate voice recording and AI processing
    await new Promise(resolve => setTimeout(resolve, 3000));

    try {
      // In a real app, you would use a library like MediaRecorder to capture audio.
      // We'll use a placeholder data URI for demonstration.
      const fakeAudioDataUri = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
      const result = await voiceToTextInput({ audioDataUri: fakeAudioDataUri });

      // Basic parsing of the structured text response
      const lines = result.structuredText.split('\n');
      lines.forEach(line => {
        const [key, value] = line.split(': ');
        if (value) {
            if (key.includes('Drug Name')) form.setValue('drugName', value);
            if (key.includes('Dosage')) form.setValue('dosage', parseFloat(value) || 0);
            if (key.includes("Veterinarian's Name")) form.setValue('vetName', value);
            if (key.includes('Purpose')) form.setValue('purpose', value);
        }
      });
      
      toast({
        title: 'Voice Input Processed',
        description: 'The form has been updated with your spoken input.',
      });
    } catch (error) {
      console.error('Error with voice input:', error);
      toast({
        variant: 'destructive',
        title: 'Voice Input Failed',
        description: 'Could not process the voice input.',
      });
    } finally {
      setIsListening(false);
    }
  };

  const onSubmit = async (data: LogUsageFormValues) => {
    setIsSaving(true);
    console.log(data);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: 'Log Saved!',
      description: `Drug usage for ${data.animalId} has been recorded.`,
    });
    form.reset();
    setIsSaving(false);
  };

  return (
    <>
    <Card>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Log Antimicrobial Usage</CardTitle>
            <CardDescription>
              Fill in the details below. Use AI tools for faster entry.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid md:grid-cols-2 gap-4">
                <Button type="button" variant="outline" className="w-full" onClick={() => setIsScanDialogOpen(true)} disabled={isScanning || isListening}>
                <Camera className="mr-2 h-4 w-4" />
                {isScanning ? 'Scanning...' : 'Scan Prescription'}
              </Button>
              <Button type="button" variant="outline" className="w-full" onClick={handleVoiceInput} disabled={isScanning || isListening}>
                <Mic className="mr-2 h-4 w-4" />
                {isListening ? 'Listening...' : 'Use Voice Input (Hindi/Marathi)'}
              </Button>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="animalId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Animal</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an animal to treat" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {livestockData.map((animal) => (
                          <SelectItem key={animal.id} value={animal.animalId}>
                            {animal.animalId} - {animal.breed}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Administration</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={'outline'}
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date('1900-01-01')
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="drugName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Drug Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Oxytetracycline" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dosage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dosage (ml)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="vetName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Veterinarian's Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Dr. Sharma" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="purpose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Purpose of Use</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Treatment for Mastitis" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
            <Button type="submit" disabled={isSaving || isScanning || isListening}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Log
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>

    <Dialog open={isScanDialogOpen} onOpenChange={setIsScanDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Scan Prescription</DialogTitle>
          <DialogDescription>
            Upload a clear photo of the handwritten prescription. The AI will attempt to extract the details.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Input id="picture" type="file" accept="image/*" onChange={handleScanPrescription} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsScanDialogOpen(false)}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
