import { Capacitor } from '@capacitor/core';

export function usePlatform() {
  // Get the platform from Capacitor
  const platform = Capacitor.getPlatform();
  
  // Helper functions to check platform
  const isNative = () => platform === 'android' || platform === 'ios';
  const isWeb = () => platform === 'web';
  const isAndroid = () => platform === 'android';
  const isIOS = () => platform === 'ios';

  const logPlatform = () => {
      console.log(`Running on: ${platform}`);
      console.log(`Is native: ${isNative()}`);
      console.log(`Is web: ${isWeb()}`);
    };
  
  // Return platform information and helpers
  return {
    platform,      // 'web', 'android', or 'ios'
    isNative,      // true if android or ios
    isWeb,         // true if web browser
    isAndroid,     // true if android
    isIOS,         // true if ios
    
    // For debugging
    logPlatform
  };
}