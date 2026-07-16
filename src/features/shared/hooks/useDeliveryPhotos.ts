import { useState, useEffect } from 'react';

export type DeliveryPhoto = {
  deliveryId: string;
  photoUrl: string;
  timestamp: string;
  location?: {
    lat: number;
    lng: number;
  };
};

export function useDeliveryPhotos() {
  const [photos, setPhotos] = useState<DeliveryPhoto[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('portal_delivery_photos');
    if (stored) {
      try {
        setPhotos(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to parse delivery photos:', error);
      }
    }
  }, []);

  const savePhoto = (deliveryId: string, photoUrl: string, location?: { lat: number; lng: number }) => {
    const newPhoto: DeliveryPhoto = {
      deliveryId,
      photoUrl,
      timestamp: new Date().toISOString(),
      location,
    };

    const updatedPhotos = [...photos, newPhoto];
    setPhotos(updatedPhotos);
    localStorage.setItem('portal_delivery_photos', JSON.stringify(updatedPhotos));
    
    return newPhoto;
  };

  const getPhotoByDeliveryId = (deliveryId: string): DeliveryPhoto | undefined => {
    return photos.find(photo => photo.deliveryId === deliveryId);
  };

  const deletePhoto = (deliveryId: string) => {
    const updatedPhotos = photos.filter(photo => photo.deliveryId !== deliveryId);
    setPhotos(updatedPhotos);
    localStorage.setItem('portal_delivery_photos', JSON.stringify(updatedPhotos));
  };

  return {
    photos,
    savePhoto,
    getPhotoByDeliveryId,
    deletePhoto,
  };
}
