import React, { useState } from 'react';
import type { Property, Executive, Visit } from '../types';
import { XIcon, SaveIcon } from './Icons';

interface VisitFormModalProps {
  onClose: () => void;
  onSave: (visit: Omit<Visit, 'id'>) => void;
  properties: Property[];
  executives: Executive[];
}

const VisitFormModal: React.FC<VisitFormModalProps> = ({ onClose, onSave, properties, executives }) => {
  const [formData, setFormData] = useState({
    propertyId: '',
    visitDate: new Date().toISOString().split('T')[0],
    potentialClient: '',
    hasBroker: false,
    brokerName: '',
    offerPrice: '',
    priceCurrency: 'CLP',
    executiveId: '',
    comments: '',
    nextAction: '',
    nextActionDeadline: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: checked }));
        if (name === 'hasBroker' && !checked) {
            setFormData(prev => ({ ...prev, brokerName: '' }));
        }
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { propertyId, visitDate, potentialClient, offerPrice, executiveId, nextAction, nextActionDeadline } = formData;
    if (!propertyId || !visitDate || !potentialClient || !offerPrice || !executiveId || !nextAction || !nextActionDeadline) {
      setError('Falta información. Por favor, complete todos los campos requeridos.');
      return;
    }
    setError('');
    onSave({
      ...formData,
      offerPrice: parseFloat(formData.offerPrice),
      priceCurrency: formData.priceCurrency as 'CLP' | 'UF',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b bg-slate-50 rounded-t-lg">
          <h2 className="text-2xl font-bold text-slate-800">Registrar Nueva Visita</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert"><p>{error}</p></div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="propertyId" className="block text-sm font-medium text-slate-700">ID Propiedad</label>
              <select name="propertyId" value={formData.propertyId} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                <option value="">Seleccione una propiedad</option>
                {properties.map(p => <option key={p.id} value={p.id}>{p.id} - {p.address}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="visitDate" className="block text-sm font-medium text-slate-700">Fecha Visita</label>
              <input type="date" name="visitDate" value={formData.visitDate} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
          </div>

          <div>
            <label htmlFor="potentialClient" className="block text-sm font-medium text-slate-700">Cliente Potencial</label>
            <input type="text" name="potentialClient" value={formData.potentialClient} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
          </div>

          <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <input id="hasBroker" name="hasBroker" type="checkbox" checked={formData.hasBroker} onChange={handleChange} className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"/>
                <label htmlFor="hasBroker" className="ml-2 block text-sm text-slate-900">Corredor Asociado</label>
              </div>
              {formData.hasBroker && (
                <div className="flex-1">
                    <label htmlFor="brokerName" className="sr-only">Nombre Corredor</label>
                    <input type="text" name="brokerName" value={formData.brokerName} onChange={handleChange} placeholder="Nombre del corredor" className="block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                </div>
              )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="offerPrice" className="block text-sm font-medium text-slate-700">Precio Ofrecido</label>
              <div className="mt-1 flex rounded-md shadow-sm">
                 <input type="number" name="offerPrice" value={formData.offerPrice} onChange={handleChange} className="block w-full flex-1 rounded-none rounded-l-md border-slate-300 focus:border-blue-500 focus:ring-blue-500" />
                 <select name="priceCurrency" value={formData.priceCurrency} onChange={handleChange} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-slate-300 bg-slate-50 text-slate-500">
                    <option>CLP</option>
                    <option>UF</option>
                 </select>
              </div>
            </div>
            <div>
                <label htmlFor="executiveId" className="block text-sm font-medium text-slate-700">Ejecutivo a Cargo</label>
                <select name="executiveId" value={formData.executiveId} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                  <option value="">Seleccione un ejecutivo</option>
                  {executives.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
            </div>
          </div>
          
          <div>
            <label htmlFor="comments" className="block text-sm font-medium text-slate-700">Comentarios</label>
            <textarea name="comments" rows={3} value={formData.comments} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nextAction" className="block text-sm font-medium text-slate-700">Próxima Acción</label>
              <input type="text" name="nextAction" value={formData.nextAction} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
            <div>
              <label htmlFor="nextActionDeadline" className="block text-sm font-medium text-slate-700">Fecha Límite Próxima Acción</label>
              <input type="date" name="nextActionDeadline" value={formData.nextActionDeadline} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
          </div>

        </form>

        <div className="flex justify-end items-center p-4 border-t bg-slate-50 rounded-b-lg">
          <button onClick={onClose} className="bg-white text-slate-700 border border-slate-300 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 transition-colors mr-2">
            Cancelar
          </button>
          <button onClick={handleSubmit} className="flex items-center bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors">
            <SaveIcon className="w-5 h-5 mr-2" />
            Guardar Visita
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitFormModal;