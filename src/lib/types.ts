export type Livestock = {
  id: string;
  animalId: string;
  breed: string;
  age: number;
  healthStatus: 'Healthy' | 'Sick' | 'Monitoring';
  photoUrl: string;
  photoHint: string;
};

export type AmuLog = {
  id: string;
  animalId: string;
  drugName: string;
  dosage: number;
  date: string;
  vetName: string;
  purpose: string;
};

export type SmartAlert = {
  id: string;
  animalId: string;
  message: string;
  date: string;
  severity: 'warning' | 'critical';
};

export type Farm = {
  id: string;
  name: string;
  farmType: 'Dairy' | 'Poultry' | 'Organic' | 'Mixed';
};

export type User = {
    id: string;
    name: string;
    email: string;
    role: 'Farmer' | 'Veterinarian';
    joiningDate: string;
    farms: Farm[];
    notifications: {
        email: boolean;
        push: boolean;
        mrlAlerts: boolean;
        amuSummaries: boolean;
    }
}
