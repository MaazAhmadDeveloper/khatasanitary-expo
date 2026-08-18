import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, FlatList, Alert } from 'react-native';
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { getAllCustomers } from '@/services/customerService';
import { getAllStock } from '@/services/stockService';
import { createBill, createBillItem } from '@/services/billService';
import { formatAmount } from '@/utils/format';
import type { Customer, Stock } from '@/types';

interface BillItemEntry {
  id: string;
  name: string;
  quantity: string;
  price: string;
  stockId?: string;
}

function generateBillNumber(): string {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const seq = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `#INV-${year}${month}${day}-${seq}`;
}

export default function AddTransactionScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { customerId, customerName } = useLocalSearchParams<{ customerId?: string; customerName?: string }>();

  const [billNumber] = useState(generateBillNumber());
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stockItems, setStockItems] = useState<Stock[]>([]);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [billItems, setBillItems] = useState<BillItemEntry[]>([]);
  const [itemName, setItemName] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => <Text className="text-base font-bold text-black">Create Bill</Text>,
      headerTitleAlign: 'center',
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity onPress={() => {}} hitSlop={8}>
          <Ionicons name="ellipsis-vertical" size={22} color="#000000" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, router]);

  const loadInitialData = useCallback(async () => {
    try {
      const [custList, stock] = await Promise.all([getAllCustomers(), getAllStock()]);
      setCustomers(custList);
      setStockItems(stock);

      if (customerId) {
        const found = custList.find((c) => c.id === customerId);
        if (found) {
          setSelectedCustomer(found);
        } else if (customerName) {
          setSelectedCustomer({
            id: customerId,
            name: customerName,
            phone: null,
            email: null,
            address: null,
            notes: null,
            createdAt: 0,
            updatedAt: 0,
          });
        }
      }
    } catch (e) {
      console.error('Failed to load initial data', e);
    }
  }, [customerId, customerName]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleSelectItem = (stock: Stock) => {
    setItemName(stock.name);
    setPrice(stock.sellingPrice?.toString() ?? stock.costPrice?.toString() ?? '');
    setShowItemModal(false);
  };

  const handleAddItem = () => {
    if (!itemName.trim()) {
      Alert.alert('Error', 'Please select or enter an item name');
      return;
    }
    if (!quantity.trim() || parseFloat(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }
    if (!price.trim() || parseFloat(price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    const stockMatch = stockItems.find((s) => s.name === itemName);
    const entry: BillItemEntry = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      name: itemName,
      quantity: quantity,
      price: price,
      stockId: stockMatch?.id,
    };
    setBillItems([...billItems, entry]);
    setItemName('');
    setQuantity('1');
    setPrice('');
  };

  const handleRemoveItem = (id: string) => {
    setBillItems(billItems.filter((item) => item.id !== id));
  };

  const grandTotal = billItems.reduce((sum, item) => {
    return sum + parseFloat(item.quantity) * parseFloat(item.price);
  }, 0);

  const handleSaveBill = async () => {
    if (!selectedCustomer) {
      Alert.alert('Error', 'Please select a customer');
      return;
    }
    if (billItems.length === 0) {
      Alert.alert('Error', 'Please add at least one item');
      return;
    }

    try {
      const bill = await createBill({
        billNumber,
        customerId: selectedCustomer.id,
        supplierName: null,
        totalAmount: grandTotal,
        amountPaid: 0,
        status: 'pending',
        date: Date.now(),
        notes: null,
      });

      for (const item of billItems) {
        const itemTotal = parseFloat(item.quantity) * parseFloat(item.price);
        await createBillItem({
          billId: bill.id,
          stockId: item.stockId ?? null,
          name: item.name,
          quantity: parseFloat(item.quantity),
          price: parseFloat(item.price),
          total: itemTotal,
        });
      }

      router.back();
    } catch (e) {
      console.error('Failed to save bill', e);
      Alert.alert('Error', 'Failed to save bill');
    }
  };

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Bill Metadata Card */}
        <Card className="m-3 p-3">
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-0.5">BILL NUMBER</Text>
              <Text className="text-base font-semibold text-black">{billNumber}</Text>
            </View>
            <View className="items-end">
              <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-0.5">DATE</Text>
              <Text className="text-base font-semibold text-black">{today}</Text>
            </View>
          </View>
        </Card>

        {/* Customer Selector */}
        <Card className="mx-3 mb-3 p-3">
          <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-2">Customer</Text>
          <TouchableOpacity
            className="flex-row items-center justify-between border border-gray-200 rounded-lg px-3 py-2"
            onPress={() => setShowCustomerModal(true)}
            activeOpacity={0.7}
          >
            {selectedCustomer ? (
              <View className="flex-row items-center gap-2 flex-1">
                <Avatar label={selectedCustomer.name} size={32} />
                <Text className="text-base text-black">{selectedCustomer.name}</Text>
              </View>
            ) : (
              <Text className="text-base text-gray-400">Select customer</Text>
            )}
            <Ionicons name="chevron-down" size={18} color="#9E9E9E" />
          </TouchableOpacity>
        </Card>

        {/* Add Items Builder */}
        <Card className="mx-3 mb-3 p-3">
          <Text className="text-sm font-semibold text-black mb-2">Add Items</Text>

          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-lg px-3 py-1 mb-2"
            onPress={() => setShowItemModal(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="search-outline" size={18} color="#616161" />
            <TextInput
              className="flex-1 text-base text-black py-2"
              placeholder="Tap to select item from stock..."
              placeholderTextColor="#9E9E9E"
              value={itemName}
              onChangeText={setItemName}
            />
          </TouchableOpacity>

          <View className="flex-row gap-2 mb-2">
            <TextInput
              className="flex-1 border border-gray-200 rounded-lg px-3 py-1 text-base text-black"
              placeholder="Qty"
              placeholderTextColor="#9E9E9E"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
            <TextInput
              className="flex-1 border border-gray-200 rounded-lg px-3 py-1 text-base text-black"
              placeholder="Price"
              placeholderTextColor="#9E9E9E"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>

          <Button
            title="Add to Bill"
            variant="primary"
            size="md"
            fullWidth
            onPress={handleAddItem}
          />
        </Card>

        {/* Added Items List */}
        <View className="mx-3 mb-3">
          <Text className="text-sm font-semibold text-black mb-2">Items ({billItems.length})</Text>
          {billItems.length === 0 ? (
            <View className="items-center justify-center py-10 gap-2">
              <Ionicons name="file-tray-outline" size={32} color="#E0E0E0" />
              <Text className="text-sm text-gray-600">No items added yet</Text>
            </View>
          ) : (
            <View className="border border-gray-200 rounded-lg overflow-hidden">
              {billItems.map((item) => {
                const itemTotal = parseFloat(item.quantity) * parseFloat(item.price);
                return (
                  <View key={item.id} className="flex-row items-center justify-between p-3 border-b border-gray-100">
                    <View className="flex-1 gap-0.5">
                      <Text className="text-base font-semibold text-black">{item.name}</Text>
                      <Text className="text-sm text-gray-600">
                        {item.quantity} x ₹{parseFloat(item.price).toFixed(2)}
                      </Text>
                    </View>
                    <Text className="text-base font-semibold text-black mx-3">₹{itemTotal.toFixed(2)}</Text>
                    <TouchableOpacity
                      className="p-1"
                      onPress={() => handleRemoveItem(item.id)}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color="#616161" />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View className="flex-row items-center justify-between px-3 py-3 border-t border-gray-200 bg-white gap-2">
        <View className="flex-1">
          <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">GRAND TOTAL</Text>
          <Text className="text-xl font-bold text-black">{formatAmount(grandTotal)}</Text>
        </View>
        <Button
          title="Save Bill"
          variant="primary"
          icon={<Ionicons name="save-outline" size={18} color="#FFFFFF" />}
          iconPosition="left"
          onPress={handleSaveBill}
        />
      </View>

      {/* Customer Selection Modal */}
      <Modal
        visible={showCustomerModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCustomerModal(false)}
      >
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between px-3 py-2 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowCustomerModal(false)} hitSlop={8}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
            <Text className="text-base font-semibold text-black">Select Customer</Text>
            <View className="w-6" />
          </View>
          <FlatList
            data={customers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="flex-row items-center gap-2 p-3 border-b border-gray-100"
                onPress={() => {
                  setSelectedCustomer(item);
                  setShowCustomerModal(false);
                }}
              >
                <Avatar label={item.name} size={36} />
                <View>
                  <Text className="text-base font-semibold text-black">{item.name}</Text>
                  {item.phone ? <Text className="text-sm text-gray-600 mt-0.5">{item.phone}</Text> : null}
                </View>
              </TouchableOpacity>
            )}
            showsVerticalScrollIndicator={false}
          />
        </SafeAreaView>
      </Modal>

      {/* Item Selection Modal */}
      <Modal
        visible={showItemModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowItemModal(false)}
      >
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between px-3 py-2 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowItemModal(false)} hitSlop={8}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
            <Text className="text-base font-semibold text-black">Select Item</Text>
            <View className="w-6" />
          </View>
          <FlatList
            data={stockItems}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="p-3 border-b border-gray-100"
                onPress={() => handleSelectItem(item)}
              >
                <View>
                  <Text className="text-base font-semibold text-black mb-0.5">{item.name}</Text>
                  <Text className="text-sm text-gray-600">
                    Stock: {item.quantity} {item.unit ?? 'pc'} • ₹{item.sellingPrice ?? 0}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            showsVerticalScrollIndicator={false}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}