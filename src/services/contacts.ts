import * as Contacts from 'expo-contacts';
import { ImportedContact } from '@/types';

export async function requestContactsPermission(): Promise<boolean> {
  const { status } = await Contacts.requestPermissionsAsync();
  return status === 'granted';
}

export async function hasContactsPermission(): Promise<boolean> {
  const { status } = await Contacts.getPermissionsAsync();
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

  const { data } = await Contacts.getContactsAsync({
    fields: [
      Contacts.Fields.Name,
      Contacts.Fields.FirstName,
      Contacts.Fields.LastName,
      Contacts.Fields.PhoneNumbers,
    ],
    sort: Contacts.SortTypes.FirstName,
  });

  const list: ImportedContact[] = [];
  for (const contact of data) {
    const phone = contact.phoneNumbers?.[0]?.number;
    if (!phone) {
      continue;
    }
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!cleanedPhone) {
      continue;
    }
    const name =
      contact.name ||
      [contact.firstName, contact.lastName].filter(Boolean).join(' ') ||
      'Unknown';
    list.push({
      id: contact.id!,
      name,
      phone: cleanedPhone,
    });
  }
  return list;
}