import React, { useState, useMemo, useCallback } from 'react';
import { DashboardIcon, BuildingIcon, BellIcon, FileTextIcon, PlusCircleIcon } from './components/Icons';
import Dashboard from './components/Dashboard';
import Properties from './components/Properties';
import Reports from './components/Reports';
import VisitFormModal from './components/VisitFormModal';
import VisitDetailModal from './components/VisitDetailModal';
import PropertyFormModal from './components/PropertyFormModal';
import type { Executive, Property, Visit, AppView } from './types';

// MOCK DATA
const executives: Executive[] = [
  { id: 'exec1', name: 'Juan Pérez' },
  { id: 'exec2', name: 'María González' },
  { id: 'exec3', name: 'Pedro Rodríguez' },
];

const initialProperties: Property[] = [
  { id: 'PROP001', address: 'Av. Providencia 1234, Providencia', status: 'disponible', imageUrl: 'https://picsum.photos/seed/PROP001/400/300', landArea: 200, builtArea: 150, dateAddedToStock: '2024-06-15', currency: 'UF' },
  { id: 'PROP002', address: 'Las Condes 5678, Las Condes', status: 'disponible', imageUrl: 'https://picsum.photos/seed/PROP002/400/300', landArea: 300, builtArea: 220, dateAddedToStock: '2024-05-20', currency: 'CLP' },
  { id: 'PROP003', address: 'Irarrázaval 9101, Ñuñoa', status: 'con_aviso', imageUrl: 'https://picsum.photos/seed/PROP003/400/300', landArea: 180, builtArea: 120, deliveryDate: '2024-08-15', currentTenant: 'Ana López', currentRent: 850000, currency: 'CLP' },
  { id: 'PROP004', address: 'Av. Vitacura 1121, Vitacura', status: 'disponible', imageUrl: 'https://picsum.photos/seed/PROP004/400/300', landArea: 400, builtArea: 300, dateAddedToStock: '2024-04-01', currency: 'UF' },
  { id: 'PROP005', address: 'La Dehesa 3141, Lo Barnechea', status: 'con_aviso', imageUrl: 'https://picsum.photos/seed/PROP005/400/300', landArea: 500, builtArea: 350, deliveryDate: '2024-09-01', currentTenant: 'Carlos Soto', currentRent: 120, currency: 'UF' },
  { id: 'PROP006', address: 'Larraín 5161, La Reina', status: 'arrendada', imageUrl: 'https://picsum.photos/seed/PROP006/400/300', landArea: 250, builtArea: 180, currency: 'CLP' },
];

const today = new Date();
const initialVisits: Visit[] = [
  { id: 'VIS001', propertyId: 'PROP001', visitDate: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), potentialClient: 'Cliente A', hasBroker: false, offerPrice: 45, priceCurrency: 'UF', executiveId: 'exec1', comments: 'Muy interesado, le gustó la distribución.', nextAction: 'Enviar borrador de contrato', nextActionDeadline: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'VIS002', propertyId: 'PROP002', visitDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), potentialClient: 'Cliente B', hasBroker: true, brokerName: 'Corredor X', offerPrice: 950000, priceCurrency: 'CLP', executiveId: 'exec2', comments: 'Le parece un poco caro, pero lo está evaluando.', nextAction: 'Llamar para seguimiento', nextActionDeadline: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'VIS003', propertyId: 'PROP003', visitDate: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(), potentialClient: 'Cliente C', hasBroker: false, offerPrice: 900000, priceCurrency: 'CLP', executiveId: 'exec1', comments: 'Le gustó, pero necesita que se entregue antes.', nextAction: 'Consultar fecha de entrega', nextActionDeadline: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'VIS004', propertyId: 'PROP004', visitDate: new Date(today.getTime() - 40 * 24 * 60 * 60 * 1000).toISOString(), potentialClient: 'Cliente D', hasBroker: false, offerPrice: 150, priceCurrency: 'UF', executiveId: 'exec3', comments: 'La encontró muy grande para sus necesidades.', nextAction: 'Ofrecer otra propiedad más pequeña', nextActionDeadline: new Date(today.getTime() - 35 * 24 * 60 * 60 * 1000).toISOString() },
];

// Helper components defined inside App.tsx for simplicity
interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'disponibles', label: 'Propiedades Disponibles', icon: <BuildingIcon /> },
    { id: 'con_aviso', label: 'Propiedades con Aviso', icon: <BellIcon /> },
    { id: 'informes', label: 'Informes', icon: <FileTextIcon /> },
  ];

  return (
    <div className="w-64 bg-slate-800 text-slate-300 flex flex-col h-screen fixed z-20 shadow-xl">
      <div className="p-6 text-center border-b border-slate-700">
        <h1 className="text-2xl font-bold text-white">Gestion <span className="text-blue-400">Visitas</span></h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id as AppView)}
            className={`w-full flex items-center p-3 rounded-lg transition-all duration-200 ${
              activeView === item.id 
              ? 'bg-slate-700 text-white shadow-md translate-x-1' 
              : 'hover:bg-slate-700 hover:text-white hover:translate-x-1'
            }`}
          >
            <div className={`w-6 h-6 mr-3 ${activeView === item.id ? 'text-blue-400' : ''}`}>{item.icon}</div>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Sauma Hermanos</p>
      </div>
    </div>
  );
};

interface HeaderProps {
  onRegisterVisit: () => void;
  onAddProperty: () => void;
}

const Header: React.FC<HeaderProps> = ({ onRegisterVisit, onAddProperty }) => {
  return (
    <div className="bg-white/90 backdrop-blur-md shadow-sm p-4 flex justify-between items-center sticky top-0 z-10 border-b border-slate-200">
      <div className="text-2xl font-semibold text-slate-800 tracking-tight">Sauma Hermanos</div>
      <div className="flex space-x-3">
        <button
            onClick={onAddProperty}
            className="flex items-center bg-slate-100 text-slate-700 border border-slate-300 font-bold py-2 px-4 rounded-lg hover:bg-slate-200 transition-all duration-200 shadow-sm"
        >
            <PlusCircleIcon className="w-5 h-5 mr-2 text-slate-600" />
            Ingreso Nueva Propiedad
        </button>
        <button
            onClick={onRegisterVisit}
            className="flex items-center bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
            <PlusCircleIcon className="w-5 h-5 mr-2" />
            Registrar Nueva Visita
        </button>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [visits, setVisits] = useState<Visit[]>(initialVisits);

  const availableProperties = useMemo(() => properties.filter(p => p.status === 'disponible'), [properties]);
  const noticedProperties = useMemo(() => properties.filter(p => p.status === 'con_aviso'), [properties]);

  // Handlers
  const handleRegisterVisit = () => setIsVisitModalOpen(true);
  const handleCloseVisitModal = () => setIsVisitModalOpen(false);
  
  const handleAddProperty = () => setIsPropertyModalOpen(true);
  const handleClosePropertyModal = () => setIsPropertyModalOpen(false);

  const handleSaveVisit = useCallback((newVisit: Omit<Visit, 'id'>) => {
    setVisits(prevVisits => [
      { ...newVisit, id: `VIS${Date.now()}` },
      ...prevVisits
    ]);
    setIsVisitModalOpen(false);
  }, []);

  const handleSaveProperty = useCallback((newProperty: Property) => {
    setProperties(prev => [...prev, newProperty]);
    setIsPropertyModalOpen(false);
    // Optionally switch view to relevant tab
    if (newProperty.status === 'disponible') setActiveView('disponibles');
    if (newProperty.status === 'con_aviso') setActiveView('con_aviso');
  }, []);

  const handleViewVisit = (visit: Visit) => {
      setSelectedVisit(visit);
  };
  
  const handleCloseVisitDetail = () => {
      setSelectedVisit(null);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard properties={properties} visits={visits} onViewVisit={handleViewVisit} />;
      case 'disponibles':
        return <Properties title="Propiedades Disponibles" properties={availableProperties} visits={visits} onViewVisit={handleViewVisit} />;
      case 'con_aviso':
        return <Properties title="Propiedades con Aviso de Entrega" properties={noticedProperties} visits={visits} onViewVisit={handleViewVisit} />;
      case 'informes':
        return <Reports properties={properties} visits={visits} executives={executives} />;
      default:
        return <Dashboard properties={properties} visits={visits} onViewVisit={handleViewVisit} />;
    }
  };

  return (
    <div className="flex bg-slate-100 min-h-screen font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 ml-64">
        <Header onRegisterVisit={handleRegisterVisit} onAddProperty={handleAddProperty} />
        <main className="p-8 max-w-7xl mx-auto">
          {renderContent()}
        </main>
      </div>
      
      {/* Modals */}
      {isVisitModalOpen && (
        <VisitFormModal
          onClose={handleCloseVisitModal}
          onSave={handleSaveVisit}
          properties={properties.filter(p => p.status !== 'arrendada')}
          executives={executives}
        />
      )}

      {isPropertyModalOpen && (
        <PropertyFormModal
            onClose={handleClosePropertyModal}
            onSave={handleSaveProperty}
        />
      )}

      {selectedVisit && (
          <VisitDetailModal
            visit={selectedVisit}
            onClose={handleCloseVisitDetail}
          />
      )}
    </div>
  );
};

export default App;