'use client';
import {
  AlertTriangle,
  ArrowUpRight,
  ClipboardList,
  DollarSign,
  Users,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { amuLogsData, livestockData, smartAlertsData } from '@/lib/data';
import type { AmuLog } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function DashboardPage() {
  const highRiskAnimals = livestockData.filter(
    (l) => l.healthStatus !== 'Healthy'
  ).length;

  const totalAmuDosage = amuLogsData.reduce(
    (acc, log) => acc + log.dosage,
    0
  );

  const recentLogs = amuLogsData
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  
  const chartData = amuLogsData.reduce((acc, log) => {
    const month = format(parseISO(log.date), 'MMM');
    const existing = acc.find(item => item.name === month);
    if (existing) {
      existing.total += log.dosage;
    } else {
      acc.push({ name: month, total: log.dosage });
    }
    return acc;
  }, [] as { name: string; total: number }[]).reverse();


  return (
    <div className="flex min-h-screen w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 md:gap-8">
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Livestock
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {livestockData.length}
              </div>
              <p className="text-xs text-muted-foreground">
                in your registered farm
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                High-Risk Animals
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highRiskAnimals}</div>
              <p className="text-xs text-muted-foreground">
                Currently sick or under monitoring
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total AMU</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalAmuDosage.toFixed(2)} ml
              </div>
              <p className="text-xs text-muted-foreground">
                Total dosage this year
              </p>
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>AMU Trends</CardTitle>
              <CardDescription>
                Antimicrobial usage over the last few months.
              </CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
               <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}ml`}
                  />
                  <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Smart MRL Alerts</CardTitle>
              <CardDescription>
                AI-powered warnings based on your recent logs.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {smartAlertsData.length > 0 ? (
                smartAlertsData.map((alert) => (
                  <Alert key={alert.id} variant={alert.severity === 'critical' ? 'destructive': 'default'} className="bg-background">
                     <AlertTriangle className="h-4 w-4" />
                     <AlertTitle>{`Alert for ${alert.animalId}`}</AlertTitle>
                    <AlertDescription>
                     {alert.message}
                     <div className="text-xs text-muted-foreground mt-1">
                        {format(parseISO(alert.date), "PPP p")}
                     </div>
                    </AlertDescription>
                  </Alert>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No alerts. Healthy herds, safe food!
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Recent AMU Logs</CardTitle>
              <CardDescription>
                A summary of the most recent drug usage logs.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/log-usage">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Animal ID</TableHead>
                  <TableHead>Drug</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentLogs.map((log: AmuLog) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="font-medium">{log.animalId}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {
                          livestockData.find((l) => l.animalId === log.animalId)
                            ?.breed
                        }
                      </div>
                    </TableCell>
                    <TableCell>{log.drugName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{log.dosage} ml</Badge>
                    </TableCell>
                    <TableCell>
                      {format(parseISO(log.date), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
