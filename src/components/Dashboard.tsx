import React from 'react';
import type { Property, Visit } from '../types';
import { BuildingIcon, CalendarIcon, EyeIcon, AlertTriangleIcon } from './Icons';

interface DashboardProps {
  properties: Property[];
  visits: Visit[];
  onViewVisit: (visit: Visit) => void;
}

const Card: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center transition-transform transform hover:scale-105 hover:shadow-md">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mr-4 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-3xl font-bold text-slate-800">{value}</p>
            <p className="text-sm font-medium text-slate-500">{title}</p>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ properties, visits, onViewVisit }) => {
    const today = new Date();
    const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const availableProperties = properties.filter(p => p.status === 'disponible').length;
    const noticedProperties = properties.filter(p => p.status === 'con_aviso').length;
    const visitsLastWeek = visits.filter(v => new Date(v.visitDate) >= oneWeekAgo).length;
    
    const visitedPropertiesLast30Days = new Set(visits.filter(v => new Date(v.visitDate) >= thirtyDaysAgo).map(v => v.propertyId));
    const notVisitedLast30DaysCount = properties.filter(p => p.status !== 'arrendada' && !visitedPropertiesLast30Days.has(p.id)).length;
    
    const getLastVisit = (propertyId: string): Visit | undefined => {
        return visits
            .filter(v => v.propertyId === propertyId)
            .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())[0];
    };

    // Identify properties requiring action (>30 days no visit)
    const actionRequiredProperties = properties
        .filter(p => p.status !== 'arrendada' && !visitedPropertiesLast30Days.has(p.id))
        .map(p => ({
            property: p,
            lastVisit: getLastVisit(p.id)
        }));

    const actionsThisWeek = visits
        .filter(v => {
            const deadline = new Date(v.nextActionDeadline);
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay()); // Sunday
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6); // Saturday
            return deadline >= startOfWeek && deadline <= endOfWeek;
        })
        .sort((a, b) => new Date(a.nextActionDeadline).getTime() - new Date(b.nextActionDeadline).getTime());

    const lastWeekVisits = visits.filter(v => {
        const visitDate = new Date(v.visitDate);
        return visitDate < today && visitDate >= oneWeekAgo;
    });

    const getPropertyById = (id: string) => properties.find(p => p.id === id);

    return (
        <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card title="Propiedades Disponibles" value={availableProperties} icon={<BuildingIcon className="w-8 h-8 text-blue-700" />} color="bg-blue-100" />
                <Card title="Propiedades con Aviso" value={noticedProperties} icon={<CalendarIcon className="w-8 h-8 text-green-700" />} color="bg-green-100" />
                <Card title="Visitas Última Semana" value={visitsLastWeek} icon={<EyeIcon className="w-8 h-8 text-purple-700" />} color="bg-purple-100" />
                <Card title="Sin Visitas (+30 días)" value={notVisitedLast30DaysCount} icon={<AlertTriangleIcon className="w-8 h-8 text-red-700" />} color="bg-red-100" />
            </div>

            {/* Action Required Section (>30 Days) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
                <div className="flex items-center mb-4">
                     <AlertTriangleIcon className="w-6 h-6 text-red-600 mr-2" />
                     <h2 className="text-xl font-bold text-slate-800">Requieren Acción (Sin visitas +30 días)</h2>
                </div>
                
                {actionRequiredProperties.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {actionRequiredProperties.map(({ property, lastVisit }) => (
                            <div key={property.id} className="p-4 border border-slate-200 rounded-lg bg-slate-50 hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-slate-700">{property.id}</h3>
                                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-semibold">Urgente</span>
                                </div>
                                <p className="text-sm text-slate-600 mb-2 truncate">{property.address}</p>
                                <div className="text-sm">
                                    <span className="font-semibold text-slate-500">Última visita: </span>
                                    {lastVisit ? (
                                        <button 
                                            onClick={() => onViewVisit(lastVisit)}
                                            className="text-blue-600 hover:text-blue-800 underline decoration-dotted font-medium"
                                            title="Ver detalle de la última visita"
                                        >
                                            {new Date(lastVisit.visitDate).toLocaleDateString()}
                                        </button>
                                    ) : (
                                        <span className="text-slate-400 italic">No registra visitas</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-slate-500 italic">Excelente gestión. No hay propiedades olvidadas por más de 30 días.</p>
                )}
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Weekly Actions */}
                <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Acciones de la Semana</h2>
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                        {actionsThisWeek.length > 0 ? actionsThisWeek.map(action => (
                            <div key={action.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                                <p className="font-semibold text-slate-700 text-sm">{action.nextAction}</p>
                                <p className="text-xs text-slate-500 mt-1">Propiedad: <span className="font-medium">{getPropertyById(action.propertyId)?.id}</span></p>
                                <p className="text-xs text-red-600 font-bold mt-1 text-right">Vence: {new Date(action.nextActionDeadline).toLocaleDateString()}</p>
                            </div>
                        )) : <p className="text-slate-500">No hay acciones pendientes para esta semana.</p>}
                    </div>
                </div>

                {/* Summary Last Week */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Resumen Visitas Semana Pasada</h2>
                     <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600 font-semibold sticky top-0 z-10">
                                <tr>
                                    <th className="p-3 rounded-tl-lg">Propiedad</th>
                                    <th className="p-3">Fecha</th>
                                    <th className="p-3">Precio Oferta</th>
                                    <th className="p-3">Comentario</th>
                                    <th className="p-3 rounded-tr-lg">Próxima Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {lastWeekVisits.length > 0 ? lastWeekVisits.map(visit => (
                                    <tr key={visit.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-3 font-bold text-slate-700">{visit.propertyId}</td>
                                        <td className="p-3 text-slate-600">
                                            <button 
                                                onClick={() => onViewVisit(visit)}
                                                className="text-blue-600 hover:underline hover:text-blue-800"
                                            >
                                                {new Date(visit.visitDate).toLocaleDateString()}
                                            </button>
                                        </td>
                                        <td className="p-3 text-slate-600">{visit.offerPrice.toLocaleString()} {visit.priceCurrency}</td>
                                        <td className="p-3 text-slate-600 italic truncate max-w-xs" title={visit.comments}>{visit.comments}</td>
                                        <td className="p-3 text-slate-600">{visit.nextAction}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="p-6 text-center text-slate-500">No hubo visitas la semana pasada.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;