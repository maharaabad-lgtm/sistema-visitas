import React, { useState } from 'react';
import type { Property, Visit } from '../types';
import { MapPinIcon, HomeIcon, CalendarIcon, EyeIcon, SearchIcon, FilterIcon } from './Icons';

interface PropertiesProps {
  title: string;
  properties: Property[];
  visits: Visit[];
  onViewVisit: (visit: Visit) => void;
}

const differenceInDays = (dateStr1: string, dateStr2?: string): number => {
    const date1 = new Date(dateStr1);
    const date2 = dateStr2 ? new Date(dateStr2) : new Date();
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const PropertyCard: React.FC<{ property: Property, lastVisit?: Visit, totalVisits: number, onViewVisit: (v: Visit) => void }> = ({ property, lastVisit, totalVisits, onViewVisit }) => {
    const isAvailable = property.status === 'disponible';
    
    const formatPrice = (price?: number, currency?: string) => {
        if (price === undefined || currency === undefined) return 'N/A';
        return currency === 'UF' ? `${price} UF` : `$${price.toLocaleString('es-CL')}`;
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden transform transition-all hover:scale-[1.01] hover:shadow-md flex flex-col">
            <div className="relative">
                <img className="h-48 w-full object-cover" src={property.imageUrl} alt={`Property at ${property.address}`} />
                <div className="absolute top-2 right-2 bg-slate-900/70 text-white px-2 py-1 rounded text-xs font-bold">
                    {property.id}
                </div>
            </div>
            <div className="p-5 flex flex-col flex-grow">
                <p className="text-slate-600 text-sm mb-3 flex items-start h-10">
                    <MapPinIcon className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-blue-500" />
                    <span className="line-clamp-2 font-medium">{property.address}</span>
                </p>
                
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm mb-4 text-slate-600 bg-slate-50 p-3 rounded-lg">
                    <div className="flex items-center"><HomeIcon className="w-3 h-3 mr-1 text-slate-400" /> <span className="font-semibold mr-1">T:</span> {property.landArea} m²</div>
                    <div className="flex items-center"><HomeIcon className="w-3 h-3 mr-1 text-slate-400" /> <span className="font-semibold mr-1">C:</span> {property.builtArea} m²</div>
                    <div className="flex items-center col-span-2"><EyeIcon className="w-3 h-3 mr-1 text-slate-400" /> Total Visitas: {totalVisits}</div>
                    {isAvailable && property.dateAddedToStock && 
                        <div className="flex items-center col-span-2"><CalendarIcon className="w-3 h-3 mr-1 text-slate-400" /> Vacancia: {differenceInDays(property.dateAddedToStock)} días</div>
                    }
                    {!isAvailable && property.deliveryDate && 
                        <div className="flex items-center col-span-2 text-orange-600 font-medium"><CalendarIcon className="w-3 h-3 mr-1" /> Entrega: {differenceInDays(property.deliveryDate)} días</div>
                    }
                </div>

                 <div className="mt-auto pt-3 border-t border-slate-100 space-y-1 text-sm">
                     {/* Specific Fields based on status */}
                     {isAvailable ? (
                         <p className="flex justify-between"><span className="text-slate-500">Última oferta:</span> <span className="font-bold text-slate-800">{formatPrice(lastVisit?.offerPrice, lastVisit?.priceCurrency)}</span></p>
                     ) : (
                         <>
                            <p className="flex justify-between"><span className="text-slate-500">Arriendo:</span> <span className="font-bold text-slate-800">{formatPrice(property.currentRent, property.currency)}</span></p>
                            <p className="truncate text-xs text-slate-400 mt-1">Inquilino: {property.currentTenant}</p>
                         </>
                     )}

                     {/* Last Visit Link */}
                     <div className="flex justify-between items-center mt-2 pt-2">
                        <span className="text-slate-500">Última Visita:</span>
                        {lastVisit ? (
                            <button 
                                onClick={() => onViewVisit(lastVisit)}
                                className="text-blue-600 font-semibold hover:text-blue-800 hover:underline decoration-dotted text-sm flex items-center transition-colors"
                            >
                                {new Date(lastVisit.visitDate).toLocaleDateString()}
                                <EyeIcon className="w-3 h-3 ml-1" />
                            </button>
                        ) : (
                            <span className="text-slate-400 italic text-xs">Sin visitas</span>
                        )}
                     </div>
                </div>
            </div>
        </div>
    );
};


const Properties: React.FC<PropertiesProps> = ({ title, properties, visits, onViewVisit }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const getLastVisit = (propertyId: string): Visit | undefined => {
        return visits
            .filter(v => v.propertyId === propertyId)
            .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())[0];
    };
    
    const getTotalVisits = (propertyId: string): number => {
        return visits.filter(v => v.propertyId === propertyId).length;
    }

    const filteredProperties = properties.filter(prop => {
        const term = searchTerm.toLowerCase();
        return (
            prop.id.toLowerCase().includes(term) ||
            prop.address.toLowerCase().includes(term)
        );
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
                
                {/* Filter Bar */}
                <div className="relative w-full md:w-80 group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <SearchIcon className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm"
                        placeholder="Buscar por ID, Dirección o Comuna..."
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                         <FilterIcon className="h-4 w-4 text-slate-300" />
                    </div>
                </div>
            </div>

            {filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
                    {filteredProperties.map(prop => (
                        <PropertyCard 
                            key={prop.id} 
                            property={prop} 
                            lastVisit={getLastVisit(prop.id)}
                            totalVisits={getTotalVisits(prop.id)}
                            onViewVisit={onViewVisit}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                    <SearchIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-700">No se encontraron propiedades</h3>
                    <p className="text-slate-500">Intenta buscar con otro ID o Comuna.</p>
                </div>
            )}
        </div>
    );
};

export default Properties;