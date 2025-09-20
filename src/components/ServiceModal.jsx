import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useCreateService, useUpdateService } from '../hooks/useServices';
import LoadingSpinner from './LoadingSpinner';

const SERVICE_TYPES = ['API', 'Database', 'Cache', 'Queue', 'Storage', 'Gateway'];

const ServiceModal = ({ isOpen, onClose, service, mode = 'create' }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'API',
    description: ''
  });

  const createServiceMutation = useCreateService();
  const updateServiceMutation = useUpdateService();

  useEffect(() => {
    if (service && mode === 'edit') {
      setFormData({
        name: service.name || '',
        type: service.type || 'API',
        description: service.description || ''
      });
    } else {
      setFormData({
        name: '',
        type: 'API',
        description: ''
      });
    }
  }, [service, mode, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (mode === 'create') {
        await createServiceMutation.mutateAsync(formData);
      } else {
        await updateServiceMutation.mutateAsync({
          id: service.id,
          ...formData
        });
      }
      onClose();
    } catch (error) {
      alert(`Failed to ${mode} service: ${error.message}`);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const isLoading = createServiceMutation.isPending || updateServiceMutation.isPending;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            {mode === 'create' ? 'Add New Service' : 'Edit Service'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Service Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="e.g., user-authentication-api"
            />
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
              Service Type
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {SERVICE_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
              placeholder="Brief description of the service..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading && <LoadingSpinner size="sm" />}
              {mode === 'create' ? 'Create Service' : 'Update Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceModal;
