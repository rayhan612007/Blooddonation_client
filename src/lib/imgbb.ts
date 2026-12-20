'use client';

import { useCallback, useState } from 'react';

export const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function validateAvatarFile(file: File): string | null {
  if (!file.size) return 'Please choose a non-empty image file';
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return 'Avatar must be a JPG, PNG, WEBP, or GIF image';
  }
  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return 'Avatar must be 5MB or smaller';
  }
  return null;
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const validationError = validateAvatarFile(file);
  if (validationError) throw new Error(validationError);

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error('ImgBB API key is not configured');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.success || !data?.data?.display_url) {
    throw new Error(data?.error?.message || 'Failed to upload image to ImgBB');
  }

  return data.data.display_url as string;
}

export function useAvatarUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');

  const upload = useCallback(async (file: File): Promise<string> => {
    const validationError = validateAvatarFile(file);
    if (validationError) {
      setError(validationError);
      throw new Error(validationError);
    }

    setError('');
    setIsUploading(true);
    setPreview(URL.createObjectURL(file));

    try {
      return await uploadImageToImgBB(file);
    } catch (uploadError) {
      const message =
        uploadError instanceof Error ? uploadError.message : 'Failed to upload image';
      setError(message);
      throw uploadError;
    } finally {
      setIsUploading(false);
    }
  }, []);

  return { isUploading, error, preview, upload, setError, setPreview };
}
