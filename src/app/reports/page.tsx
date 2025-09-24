'use client';

import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { generateComplianceReport } from '@/ai/flows/compliance-reporting';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { userData as initialUserData } from '@/lib/data';
import type { User } from '@/lib/types';
import { Textarea } from '@/components/ui/textarea';

const reportSchema = z.object({
  farmId: z.string().min(1, { message: 'Please select a farm.' }),
  dateRange: z.object(
    {
      from: z.date({ required_error: 'A start date is required.' }),
      to: z.date({ required_error: 'An end date is required.' }),
    },
    { required_error: 'A date range is required.' }
  ),
});

type ReportFormValues = z.infer<typeof reportSchema>;

export default function ReportsPage() {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportResult, setReportResult] = useState<{ summary: string; flowchart: string } | null>(null);
  const [userData, setUserData] = useState<User>(initialUserData);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      farmId: userData.farms[0]?.id || '',
      dateRange: {
        from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
        to: new Date(),
      },
    },
  });

  const onSubmit = async (data: ReportFormValues) => {
    setIsGenerating(true);
    setReportResult(null);
    toast({
      title: 'Generating Report...',
      description: 'AI is analyzing your compliance data.',
    });

    try {
      const input = {
        farmId: data.farmId,
        dateRangeStart: format(data.dateRange.from, 'yyyy-MM-dd'),
        dateRangeEnd: format(data.dateRange.to, 'yyyy-MM-dd'),
      };
      const result = await generateComplianceReport(input);
      setReportResult(result);
      toast({
        title: 'Report Generated!',
        description: 'Your compliance summary is ready.',
      });
    } catch (error) {
      console.error('Error generating report:', error);
      toast({
        variant: 'destructive',
        title: 'Report Generation Failed',
        description: 'Could not generate the compliance report.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="grid gap-8">
      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle>Compliance Reporting</CardTitle>
              <CardDescription>
                Generate an AI summary and flowchart of AMU and MRL compliance for your farm.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="farmId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Farm</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a farm" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {userData.farms.map((farm) => (
                            <SelectItem key={farm.id} value={farm.id}>
                              {farm.name} ({farm.id})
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
                  name="dateRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date range</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            id="date"
                            variant={'outline'}
                            className={cn(
                              'w-full justify-start text-left font-normal',
                              !field.value.from && 'text-muted-foreground'
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value?.from ? (
                              field.value.to ? (
                                <>
                                  {format(field.value.from, 'LLL dd, y')} -{' '}
                                  {format(field.value.to, 'LLL dd, y')}
                                </>
                              ) : (
                                format(field.value.from, 'LLL dd, y')
                              )
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={field.value.from}
                            selected={{ from: field.value.from, to: field.value.to }}
                            onSelect={field.onChange}
                            numberOfMonths={2}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button type="submit" disabled={isGenerating}>
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Report
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
      
      {reportResult && (
        <div className="grid md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>AI Compliance Summary</CardTitle>
                    <CardDescription>
                        AI-generated summary of your farm's compliance.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Alert className="bg-background">
                        <Wand2 className="h-4 w-4" />
                        <AlertTitle>Analysis Complete</AlertTitle>
                        <AlertDescription className="prose prose-sm max-w-none text-foreground">
                            {reportResult.summary}
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Compliance Flowchart</CardTitle>
                    <CardDescription>
                       Mermaid code for the generated flowchart.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                   <Textarea
                        readOnly
                        value={reportResult.flowchart}
                        className="h-64 font-mono text-xs bg-muted"
                    />
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  );
}
