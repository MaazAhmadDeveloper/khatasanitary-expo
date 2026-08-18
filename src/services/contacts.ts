import {
  Contact,
  ContactField,
  ContactsSortOrder,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-contacts';
import { ImportedContact } from '@/types';

export async function requestContactsPermission(): Promise<boolean> {
  const { status } = await requestPermissionsAsync();
  return status === 'granted';
}

export async function hasContactsPermission(): Promise<boolean> {
  const { status } = await getPermissionsAsync();
  return status === 'granted';
}

export async function loadContacts(): Promise<ImportedContact[]> {
  const granted = await hasContactsPermission();
  if (!granted) {
    const permGranted = await requestContactsPermission();
    if (!permGranted) {
      return [];
    }
  }

  const contacts = await Contact.getAllDetails(
    [ContactField.FULL_NAME, ContactField.PHONES, ContactField.GIVEN_NAME, ContactField.FAMILY_NAME],
    {
      sortOrder: ContactsSortOrder.GivenName,
    }
  );

  const list: ImportedContact[] = [];
  for (const contact of contacts) {
    const phone = contact.phones?.[0]?.number;
    if (!phone) {
      continue;
    }
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!cleanedPhone) {
      continue;
    }
    const fullName = (contact as { fullName?: string }).fullName;
    const givenName = (contact as { givenName?: string }).givenName;
    const familyName = (contact as { familyName?: string }).familyName;
    const name =
      fullName || [givenName, familyName].filter(Boolean).join(' ') || 'Unknown';
    list.push({
      id: contact.id,
      name,
      phone: cleanedPhone,
    });
  }
  return list;
}
