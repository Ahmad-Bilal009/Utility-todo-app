// Custom hook to manage camera permissions

import { useState, useEffect } from 'react';
import { Camera } from 'expo-camera';
import { BarCodeScanner } from 'expo-barcode-scanner';

type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export const usePermissions = () => {
    const [cameraPermission, setCameraPermission] = useState<PermissionStatus>('undetermined');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkPermissions();
    }, []);

    const checkPermissions = async () => {
        setIsLoading(true);
        try {
            const { status } = await Camera.getCameraPermissionsAsync();
            setCameraPermission(status as PermissionStatus);
        } catch (error) {
            console.error('Error checking permissions:', error);
            setCameraPermission('denied');
        } finally {
            setIsLoading(false);
        }
    };

    const requestCameraPermission = async (): Promise<boolean> => {
        try {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setCameraPermission(status as PermissionStatus);
            return status === 'granted';
        } catch (error) {
            console.error('Error requesting camera permission:', error);
            return false;
        }
    };

    return {
        cameraPermission,
        isLoading,
        requestCameraPermission,
        hasPermission: cameraPermission === 'granted',
    };
};
