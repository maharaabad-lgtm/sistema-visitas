import React, { useState } from 'react';
import type { Property } from '../types';
import { XIcon, SaveIcon, BuildingIcon } from './Icons';

interface PropertyFormModalProps {
  onClose: () => void;
  onSave: (property: Property) => void;
}

const PropertyFormModal: React.FC<PropertyFormModalProps> = ({ onClose, onSave }) => {
  const [statusType, setStatusType] = useState<'disponible' | 'con_aviso'>('disponible');
  const [formData, setFormData] = useState({
    id: '',
    address: '',
    landArea: '',
    builtArea: '',
    price: '',
    currency: 'UF',
    imageUrl: 'https://picsum.photos/400/300', // Default placeholder
    // Fields for 'con_aviso'
    deliveryDate: '',
    currentTenant: '',
    currentRent: '',
  });

  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id || !formData.address || !formData.landArea || !formData.builtArea || !formData.price) {
        setError('Por favor complete los campos obligatorios de la propiedad.');
        return;
    }

    if (statusType === 'con_aviso' && (!formData.deliveryDate || !formData.currentTenant)) {
        setError('Para propiedades con aviso, debe ingresar fecha de entrega y arrendatario actual.');
        return;
    }

    const newProperty: Property = {
        id: formData.id,
        address: formData.address,
        status: statusType,
        imageUrl: formData.imageUrl,
        landArea: Number(formData.landArea),
        builtArea: Number(formData.builtArea),
        currency: formData.currency as 'UF' | 'CLP',
        dateAddedToStock: new Date().toISOString(), // Set entry date
    };

    // Add specific fields based on type
    if (statusType === 'con_aviso') {
        newProperty.deliveryDate = formData.deliveryDate;
        newProperty.currentTenant = formData.currentTenant;
        newProperty.currentRent = formData.currentRent ? Number(formData.currentRent) : undefined;
    } 
    // For available, we track the "last price" as the one entered in the form potentially
    // Note: The mock data structure has price in visits, but 'con_aviso' has currentRent on property.
    // We will assume the input price is the "asking price" (offer price context) or current rent depending on context.
    // For this simple app, we store basic info.

    onSave(newProperty);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b bg-slate-50 rounded-t-lg">
          <div className="flex items-center">
             <BuildingIcon className="w-6 h-6 text-blue-600 mr-2" />
             <h2 className="text-2xl font-bold text-slate-800">Ingreso Nueva Propiedad</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md text-sm"><p>{error}</p></div>}
          
          {/* Type Selection */}
          <div className="flex p-1 bg-slate-100 rounded-lg mb-6">
            <button
                type="button"
                onClick={() => setStatusType('disponible')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${statusType === 'disponible' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Propiedad Disponible
            </button>
            <button
                type="button"
                onClick={() => setStatusType('con_aviso')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all ${statusType === 'con_aviso' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Con Aviso de Entrega
            </button>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-slate-700">ID Propiedad</label>
              <input type="text" name="id" value={formData.id} onChange={handleChange} placeholder="Ej: PROP-00X" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Dirección / Comuna</label>
              <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Av. Principal 123, Santiago" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">M² Terreno</label>
              <input type="number" name="landArea" value={formData.landArea} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">M² Construidos</label>
              <input type="number" name="builtArea" value={formData.builtArea} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700">
                   {statusType === 'disponible' ? 'Último Precio Arriendo' : 'Precio Arriendo Actual'}
               </label>
               <div className="mt-1 flex rounded-md shadow-sm">
                 <input type="number" name="price" value={formData.price} onChange={handleChange} className="block w-full flex-1 rounded-none rounded-l-md border-slate-300 focus:border-blue-500 focus:ring-blue-500" />
                 <select name="currency" value={formData.currency} onChange={handleChange} className="inline-flex items-center px-2 rounded-r-md border border-l-0 border-slate-300 bg-slate-50 text-slate-500 text-sm">
                    <option>CLP</option>
                    <option>UF</option>
                 </select>
               </div>
            </div>
          </div>

          {/* Conditional Fields for 'con_aviso' */}
          {statusType === 'con_aviso' && (
             <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-4 animate-fade-in">
                <h3 className="font-semibold text-blue-800 text-sm uppercase">Datos de Entrega</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Arrendatario Actual</label>
                        <input type="text" name="currentTenant" value={formData.currentTenant} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Fecha de Entrega</label>
                        <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500" />
                    </div>
                </div>
             </div>
          )}
          
          <div>
             <label className="block text-sm font-medium text-slate-700">URL Foto Referencial</label>
             <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm text-slate-500" />
          </div>

        </form>

        <div className="flex justify-end items-center p-4 border-t bg-slate-50 rounded-b-lg">
          <button onClick={onClose} className="bg-white text-slate-700 border border-slate-300 font-bold py-2 px-4 rounded-lg hover:bg-slate-50 transition-colors mr-2">
            Cancelar
          </button>
          <button onClick={handleSubmit} className="flex items-center bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors shadow-md">
            <SaveIcon className="w-5 h-5 mr-2" />
            Guardar Propiedad
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyFormModal;