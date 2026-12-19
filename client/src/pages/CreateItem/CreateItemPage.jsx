import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGES_PER_ITEM,
  MAX_IMAGE_SIZE_BYTES,
} from '../../constants';
import { campusService } from '../../services/campusService';
import { categoryService } from '../../services/categoryService';
import { itemService } from '../../services/itemService';
import { getApiErrorMessage } from '../../utils/formatters';

const itemFormSchema = z.object({
  type: z.enum(['LOST', 'FOUND']),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  categoryId: z.string().uuid('Please select a category'),
  campusId: z.string().uuid('Please select a campus').optional(),
  location: z.string().trim().min(2, 'Location is required').max(200),
  itemDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select a valid date'),
});

export default function CreateItemPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const initialType = searchParams.get('type') === 'FOUND' ? 'FOUND' : 'LOST';
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [removeImageIds, setRemoveImageIds] = useState([]);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.list,
  });

  const { data: campuses = [] } = useQuery({
    queryKey: ['campuses'],
    queryFn: campusService.list,
  });

  const { data: existingItem } = useQuery({
    queryKey: ['item', id],
    queryFn: () => itemService.getById(id),
    enabled: isEditMode,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      type: initialType,
      title: '',
      description: '',
      categoryId: '',
      campusId: '',
      location: '',
      itemDate: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    if (!isEditMode && campuses.length > 0 && !watch('campusId')) {
      setValue('campusId', campuses[0].id);
    }
  }, [campuses, isEditMode, setValue, watch]);

  useEffect(() => {
    if (existingItem) {
      reset({
        type: existingItem.type,
        title: existingItem.title,
        description: existingItem.description,
        categoryId: existingItem.categoryId,
        campusId: existingItem.campusId,
        location: existingItem.location,
        itemDate: existingItem.itemDate,
      });
    }
  }, [existingItem, reset]);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const validFiles = [];

    for (const file of files) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Only JPG, PNG, and WebP images are allowed`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast.error(`${file.name}: Image must be 5 MB or smaller`);
        continue;
      }
      validFiles.push(file);
    }

    const combined = [...selectedFiles, ...validFiles].slice(0, MAX_IMAGES_PER_ITEM);
    setSelectedFiles(combined);
    setPreviews(combined.map((f) => URL.createObjectURL(f)));
  };

  const removeNewFile = (index) => {
    const nextFiles = selectedFiles.filter((_, idx) => idx !== index);
    setSelectedFiles(nextFiles);
    setPreviews(nextFiles.map((f) => URL.createObjectURL(f)));
  };

  const mutation = useMutation({
    mutationFn: (formData) =>
      isEditMode ? itemService.update(id, formData) : itemService.create(formData),
    onSuccess: (savedItem) => {
      toast.success(isEditMode ? 'Report updated' : 'Report posted successfully');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      if (isEditMode) {
        queryClient.invalidateQueries({ queryKey: ['item', id] });
      }
      navigate(`/items/${savedItem.id}`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const onSubmit = (values) => {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    if (isEditMode && removeImageIds.length > 0) {
      formData.append('removeImageIds', JSON.stringify(removeImageIds));
    }
    selectedFiles.forEach((file) => formData.append('images', file));
    mutation.mutate(formData);
  };

  const activeType = watch('type');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-5 w-full min-w-0">
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-[#1C1E21]">
          {isEditMode ? 'Edit Item Report' : 'Create Lost or Found Report'}
        </h1>
        <p className="text-sm text-[#65676B]">
          Provide accurate details so fellow students can help identify the item.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* LOST / FOUND toggle */}
        <div className="grid grid-cols-2 gap-2">
          {['LOST', 'FOUND'].map((typeOption) => (
            <button
              key={typeOption}
              type="button"
              onClick={() => setValue('type', typeOption)}
              className={`py-2.5 px-2 min-h-[44px] rounded-xl font-bold text-xs sm:text-sm border transition ${
                activeType === typeOption
                  ? typeOption === 'LOST'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-[#1877F2] text-white border-[#1877F2]'
                  : 'bg-[#F0F2F5] text-[#65676B] border-transparent'
              }`}
            >
              {typeOption === 'LOST' ? 'I Lost Something' : 'I Found Something'}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Item Title</label>
          <input
            type="text"
            {...register('title')}
            placeholder="e.g. Black HP Laptop Charger"
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold mb-1">Category</label>
            <select
              {...register('categoryId')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs text-rose-600 mt-1">{errors.categoryId.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              {activeType === 'LOST' ? 'Date Lost' : 'Date Found'}
            </label>
            <input
              type="date"
              {...register('itemDate')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            {errors.itemDate && (
              <p className="text-xs text-rose-600 mt-1">{errors.itemDate.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold mb-1">Location</label>
            <input
              type="text"
              {...register('location')}
              placeholder="e.g. Science Building Room 204"
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
            />
            {errors.location && (
              <p className="text-xs text-rose-600 mt-1">{errors.location.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Campus</label>
            <select
              {...register('campusId')}
              disabled={isEditMode}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm bg-white disabled:bg-gray-100"
            >
              {campuses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea
            rows={4}
            {...register('description')}
            placeholder="Describe color, brand, distinguishing marks, or circumstances..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1877F2]"
          />
          {errors.description && (
            <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>
          )}
        </div>

        {/* Existing images in edit mode */}
        {isEditMode && existingItem?.images?.length > 0 && (
          <div className="space-y-2">
            <label className="block text-sm font-semibold">Current Images</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {existingItem.images
                .filter((img) => !removeImageIds.includes(img.id))
                .map((img) => (
                  <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border bg-gray-100">
                    <img src={img.imageUrl} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setRemoveImageIds((prev) => [...prev, img.id])}
                      className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-black/65 text-white hover:bg-black/80"
                      title="Remove image"
                      aria-label="Remove image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* New Image Upload */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold">
            Item Images (JPG, PNG, WebP · max 5 MB each, up to {MAX_IMAGES_PER_ITEM})
          </label>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-5 min-h-[112px] cursor-pointer hover:border-[#1877F2] transition bg-[#F0F2F5]/50 text-center">
            <ImagePlus className="w-7 h-7 text-[#1877F2] mb-1.5" />
            <span className="text-sm font-medium text-[#1C1E21]">Tap or click to select images</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {previews.map((src, idx) => (
                <div key={src} className="relative aspect-square rounded-lg overflow-hidden border bg-gray-100">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewFile(idx)}
                    aria-label="Remove selected image"
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-full bg-black/65 text-white hover:bg-black/80"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto sm:min-w-[120px] py-3 px-4 min-h-[44px] rounded-xl bg-[#F0F2F5] hover:bg-gray-200 text-[#1C1E21] font-semibold text-sm transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="flex-1 py-3 px-4 min-h-[44px] rounded-xl bg-[#1877F2] hover:bg-[#166FE5] disabled:opacity-60 text-white font-bold text-sm transition"
          >
            {mutation.isPending
              ? 'Saving...'
              : isEditMode
              ? 'Update Item Report'
              : 'Publish Item Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
