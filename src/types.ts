export type Executive = {
  id: string;
  name: string;
};

export type Property = {
  id: string;
  address: string;
  status: 'disponible' | 'con_aviso' | 'arrendada';
  imageUrl: string;
  landArea: number;
  builtArea: number;
  dateAddedToStock?: string;
  deliveryDate?: string;
  currentTenant?: string;
  currentRent?: number;
  currency: 'CLP' | 'UF';
};

export type Visit = {
  id: string;
  propertyId: string;
  visitDate: string;
  potentialClient: string;
  hasBroker: boolean;
  brokerName?: string;
  offerPrice: number;
  priceCurrency: 'CLP' | 'UF';
  executiveId: string;
  comments: string;
  nextAction: string;
  nextActionDeadline: string;
};

export type AppView = 'dashboard' | 'disponibles' | 'con_aviso' | 'informes';