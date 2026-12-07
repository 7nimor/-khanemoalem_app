import { Alert, Linking } from 'react-native';

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function displayPhone(phone: string): string {
  return phone.trim().replace(/[–—]/g, '-');
}

export function toTelUrl(phone: string): string {
  return `tel:${normalizePhone(phone)}`;
}

export async function callPhone(phone: string): Promise<void> {
  try {
    await Linking.openURL(toTelUrl(phone));
  } catch {
    Alert.alert('خطا', 'امکان برقراری تماس وجود ندارد.');
  }
}
