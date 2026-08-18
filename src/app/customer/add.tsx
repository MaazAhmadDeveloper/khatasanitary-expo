import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Contact } from 'expo-contacts';

import { createCustomer } from '@/services/customerService';

export default function AddCustomerScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const handleImportContact = async () => {
    setImporting(true);
    try {
      const contact = await Contact.presentPicker();
      if (contact) {
        const [fullName, phones] = await Promise.all([
          contact.getFullName(),
          contact.getPhones(),
        ]);
        if (fullName) setName(fullName);
        if (phones.length > 0) setPhone(phones[0].number ?? '');
      }
    } catch (e) {
      console.error('Failed to import contact', e);
    } finally {
      setImporting(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a customer name');
      return;
    }
    setSaving(true);
    try {
      await createCustomer({
        name: name.trim(),
        phone: phone.trim() || null,
        email: null,
        address: null,
        notes: null,
      });
      router.back();
    } catch (e) {
      console.error('Failed to save customer', e);
      Alert.alert('Error', 'Failed to save customer');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-black">Add New Customer</Text>
        <View className="w-7" />
      </View>

      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-5 gap-4">
          {/* Import Contact */}
          <TouchableOpacity
            className="bg-gray-100 border border-gray-300 py-3 rounded-lg flex-row items-center justify-center gap-2"
            onPress={handleImportContact}
            disabled={importing}
            activeOpacity={0.7}
          >
            <Ionicons name="person-add-outline" size={18} color="#000000" />
            <Text className="text-sm font-medium text-black">
              {importing ? 'Opening contacts...' : 'Select from Contacts'}
            </Text>
          </TouchableOpacity>

          {/* Customer Name */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Customer Name</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 text-base text-black"
              placeholder="e.g., Rahul Sharma"
              placeholderTextColor="#9E9E9E"
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Phone Number */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Phone Number</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 text-base text-black"
              placeholder="e.g., +91 98765 43210"
              placeholderTextColor="#9E9E9E"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>
        </View>
      </ScrollView>

      {/* Save Action Button */}
      <View className="border-t border-gray-200 bg-white px-4 py-3">
        <TouchableOpacity
          className={['bg-black py-4 rounded-xl items-center justify-center', saving ? 'opacity-50' : ''].join(' ')}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.7}
        >
          <Text className="text-base font-semibold text-white">Save Customer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}