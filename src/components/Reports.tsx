import React, { useState, useMemo } from 'react';
import type { Property, Visit, Executive } from '../types';

interface ReportsProps {
  properties: Property[];
  visits: Visit[];
  executives: Executive[];
}

type ReportTab = 'byExecutive' | 'byProperty' | 'actionRequired';

const Reports: React.FC<ReportsProps> = ({ properties, visits, executives }) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('byExecutive');

  const tabs: { id: ReportTab; label: string }[] = [
    { id: 'byExecutive', label: 'Por Ejecutivo' },
    { id: 'byProperty', label: 'Por Propiedad' },
    { id: 'actionRequired', label: 'Requiere Acción' },
  ];
  
  const today = new Date();
  const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  const getExecutiveVisits = (execId: string, fromDate: Date) => {
    return visits.filter(v => v.executiveId === execId && new Date(v.visitDate) >= fromDate).length;
  };

  const getExecutivePendingActions = (execId: string) => {
    return visits.filter(v => v.executiveId === execId && new Date(v.nextActionDeadline) >= today);
  };

  const getLastVisit = (propertyId: string): Visit | undefined => {
        return visits
            .filter(v => v.propertyId === propertyId)
            .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())[0];
    };

  const propertiesRequiringAction = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return properties
      .filter(p => p.status !== 'arrendada')
      .map(p => ({
        property: p,
        lastVisit: getLastVisit(p.id)
      }))
      .filter(({ property, lastVisit }) => {
        if (!lastVisit) {
          // If added more than 30 days ago and no visits, requires action
          return property.dateAddedToStock ? new Date(property.dateAddedToStock) < thirtyDaysAgo : true;
        }
        return new Date(lastVisit.visitDate) < thirtyDaysAgo;
      });
  }, [properties, visits]);

  const renderContent = () => {
    switch (activeTab) {
      case 'byExecutive':
        return (
          <div className="space-y-4">
            {executives.map(exec => (
              <div key={exec.id} className="bg-white p-4 rounded-lg shadow">
                <h3 className="font-bold text-lg text-slate-800">{exec.name}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  <p><strong>Visitas última semana:</strong> {getExecutiveVisits(exec.id, oneWeekAgo)}</p>
                  <p><strong>Visitas último mes:</strong> {getExecutiveVisits(exec.id, oneMonthAgo)}</p>
                  <div>
                    <p className="font-bold">Acciones pendientes: {getExecutivePendingActions(exec.id).length}</p>
                    <ul className="list-disc list-inside text-sm text-slate-600">
                      {getExecutivePendingActions(exec.id).slice(0, 3).map(v => <li key={v.id}>{v.nextAction} (Prop: {v.propertyId})</li>)}
                      {getExecutivePendingActions(exec.id).length > 3 && <li>...y más</li>}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'byProperty':
        return (
            <div className="overflow-x-auto bg-white rounded-lg shadow">
                <table className="w-full text-left">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="p-4 font-semibold text-slate-600">Propiedad</th>
                            <th className="p-4 font-semibold text-slate-600">Estado</th>
                            <th className="p-4 font-semibold text-slate-600">Última Oferta</th>
                            <th className="p-4 font-semibold text-slate-600">Última Visita</th>
                            <th className="p-4 font-semibold text-slate-600">Último Ejecutivo</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {properties.filter(p => p.status !== 'arrendada').map(prop => {
                            const lastVisit = getLastVisit(prop.id);
                            const lastExecutive = executives.find(e => e.id === lastVisit?.executiveId);
                            return (
                                <tr key={prop.id} className="hover:bg-slate-50">
                                    <td className="p-4 font-medium text-slate-800">{prop.id}</td>
                                    <td className="p-4"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${prop.status === 'disponible' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{prop.status === 'disponible' ? 'Disponible' : 'Con Aviso'}</span></td>
                                    <td className="p-4">{lastVisit ? `${lastVisit.offerPrice.toLocaleString()} ${lastVisit.priceCurrency}` : 'N/A'}</td>
                                    <td className="p-4">{lastVisit ? new Date(lastVisit.visitDate).toLocaleDateString() : 'N/A'}</td>
                                    <td className="p-4">{lastExecutive?.name || 'N/A'}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
        case 'actionRequired':
            return (
                <div className="space-y-4">
                  {propertiesRequiringAction.map(({ property, lastVisit }) => {
                    const executive = executives.find(e => e.id === lastVisit?.executiveId);
                    return (
                        <div key={property.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
                            <h3 className="font-bold text-lg text-slate-800">{property.id} - <span className="text-red-600">Requiere Acción</span></h3>
                            {lastVisit ? (
                                <div className="mt-2 text-sm text-slate-600">
                                    <p><strong>Última visita:</strong> {new Date(lastVisit.visitDate).toLocaleDateString()}</p>
                                    <p><strong>Ejecutivo a cargo:</strong> {executive?.name || 'N/A'}</p>
                                    <p><strong>Última acción registrada:</strong> {lastVisit.nextAction}</p>
                                </div>
                            ) : (
                                <p className="mt-2 text-slate-500 font-semibold">La propiedad no registra visitas.</p>
                            )}
                        </div>
                    )
                  })}
                  {propertiesRequiringAction.length === 0 && <p className="text-center p-8 bg-white rounded-lg shadow">Ninguna propiedad requiere acción inmediata.</p>}
                </div>
            );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Informes</h1>
      <div className="bg-white p-2 rounded-lg shadow-sm flex space-x-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md font-semibold transition-colors text-sm ${
              activeTab === tab.id
                ? 'bg-blue-500 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-6">{renderContent()}</div>
    </div>
  );
};

export default Reports;