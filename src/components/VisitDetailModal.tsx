import React from 'react';
import type { Visit } from '../types';
import { XIcon, FileTextIcon, CalendarIcon, EyeIcon } from './Icons';

interface VisitDetailModalProps {
  visit: Visit;
  onClose: () => void;
}

const VisitDetailModal: React.FC<VisitDetailModalProps> = ({ visit, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fade-in">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 bg-slate-50 rounded-t-lg">
          <div className="flex items-center text-slate-800">
            <FileTextIcon className="w-6 h-6 mr-2 text-blue-600" />
            <h2 className="text-xl font-bold">Detalle de Visita</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto text-slate-700">
            
            {/* Header Info */}
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex justify-between items-start">
                <div>
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-wider">Propiedad</p>
                    <p className="text-2xl font-bold text-slate-800">{visit.propertyId}</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-wider">Fecha Visita</p>
                    <div className="flex items-center justify-end text-blue-700 font-semibold">
                        <CalendarIcon className="w-4 h-4 mr-1" />
                        {new Date(visit.visitDate).toLocaleDateString()}
                    </div>
                </div>
            </div>

            {/* Main Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Cliente Potencial</label>
                    <p className="font-medium border-b border-slate-100 pb-1">{visit.potentialClient}</p>
                </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Precio Ofrecido</label>
                    <p className="font-medium border-b border-slate-100 pb-1">
                        {visit.offerPrice.toLocaleString('es-CL')} {visit.priceCurrency}
                    </p>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Ejecutivo a Cargo</label>
                    <p className="font-medium border-b border-slate-100 pb-1">{visit.executiveId}</p> {/* In a real app, resolve ID to Name */}
                </div>
                <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Corredor</label>
                     <p className="font-medium border-b border-slate-100 pb-1">
                        {visit.hasBroker ? visit.brokerName : 'Directo (Sin Corredor)'}
                     </p>
                </div>
            </div>

            {/* Comments Section */}
            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Comentarios de la Visita</label>
                <div className="bg-slate-50 p-4 rounded-md text-slate-600 italic border border-slate-100">
                    "{visit.comments}"
                </div>
            </div>

            {/* Next Action Section */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <div className="flex items-start">
                    <EyeIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-3" />
                    <div>
                        <p className="text-blue-900 font-bold text-sm uppercase mb-1">Próxima Acción Comprometida</p>
                        <p className="text-blue-800 font-medium">{visit.nextAction}</p>
                        <p className="text-blue-600 text-sm mt-1">
                            Fecha Límite: <span className="font-bold">{new Date(visit.nextActionDeadline).toLocaleDateString()}</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg flex justify-end">
          <button 
            onClick={onClose}
            className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold py-2 px-6 rounded-lg transition-colors shadow-sm"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitDetailModal;