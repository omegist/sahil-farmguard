import type { Livestock, AmuLog, SmartAlert, User } from './types';
import imageData from './placeholder-images.json';

export const livestockData: Livestock[] = [
  {
    id: '1',
    animalId: 'HF-001',
    breed: 'Holstein Friesian',
    age: 4,
    healthStatus: 'Healthy',
    photoUrl: imageData.placeholderImages[0].imageUrl,
    photoHint: imageData.placeholderImages[0].imageHint,
  },
  {
    id: '2',
    animalId: 'JY-002',
    breed: 'Jersey',
    age: 5,
    healthStatus: 'Monitoring',
    photoUrl: imageData.placeholderImages[1].imageUrl,
    photoHint: imageData.placeholderImages[1].imageHint,
  },
  {
    id: '3',
    animalId: 'MU-003',
    breed: 'Murrah',
    age: 6,
    healthStatus: 'Healthy',
    photoUrl: imageData.placeholderImages[2].imageUrl,
    photoHint: imageData.placeholderImages[2].imageHint,
  },
  {
    id: '4',
    animalId: 'GR-004',
    breed: 'Gir',
    age: 3,
    healthStatus: 'Sick',
    photoUrl: imageData.placeholderImages[3].imageUrl,
    photoHint: imageData.placeholderImages[3].imageHint,
  },
  {
    id: '5',
    animalId: 'SW-005',
    breed: 'Sahiwal',
    age: 7,
    healthStatus: 'Healthy',
    photoUrl: imageData.placeholderImages[4].imageUrl,
    photoHint: imageData.placeholderImages[4].imageHint,
  },
];

export const amuLogsData: AmuLog[] = [
  {
    id: 'log-1',
    animalId: 'JY-002',
    drugName: 'Enrofloxacin',
    dosage: 10,
    date: '2024-07-15T10:00:00Z',
    vetName: 'Dr. Anjali Rao',
    purpose: 'Respiratory infection',
  },
  {
    id: 'log-2',
    animalId: 'GR-004',
    drugName: 'Oxytetracycline',
    dosage: 25,
    date: '2024-07-18T14:30:00Z',
    vetName: 'Dr. Vikram Singh',
    purpose: 'Mastitis treatment',
  },
  {
    id: 'log-3',
    animalId: 'GR-004',
    drugName: 'Amoxicillin',
    dosage: 15,
    date: '2024-06-20T09:00:00Z',
    vetName: 'Dr. Priya Sharma',
    purpose: 'Wound infection',
  },
  {
    id: 'log-4',
    animalId: 'HF-001',
    drugName: 'Ceftiofur',
    dosage: 5,
    date: '2024-05-10T11:00:00Z',
    vetName: 'Dr. Anjali Rao',
    purpose: 'Prophylactic use',
  },
];

export const smartAlertsData: SmartAlert[] = [
    {
        id: 'alert-1',
        animalId: 'GR-004',
        message: 'Dosage of Oxytetracycline exceeds safe limits for the Gir breed.',
        date: '2024-07-18T14:32:00Z',
        severity: 'critical'
    },
    {
        id: 'alert-2',
        animalId: 'GR-004',
        message: 'Repeated use of antibiotics detected in the last 30 days. Consider alternative treatments.',
        date: '2024-07-18T14:35:00Z',
        severity: 'warning'
    },
     {
        id: 'alert-3',
        animalId: 'JY-002',
        message: 'Animal status is "Monitoring". Keep a close watch on AMU logs.',
        date: '2024-07-15T10:05:00Z',
        severity: 'warning'
    }
];

export const userData: User = {
    id: 'user-1',
    name: 'Ravi Kumar',
    email: 'ravi.kumar@example.com',
    role: 'Farmer',
    joiningDate: '2023-01-15T09:30:00Z',
    farms: [
        { id: 'FARM-001', name: 'Kumar Dairy Farm', farmType: 'Dairy' },
        { id: 'FARM-002', name: 'Green Valley Organics', farmType: 'Organic' }
    ],
    notifications: {
        email: true,
        push: false,
        mrlAlerts: true,
        amuSummaries: true,
    }
};
