import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Keyboard, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SearchInput } from '@/components/ui/Input';
import {
  createBill,
  createBillItem,
  deleteBillItems,
  getBill,
  getBillItems,
  updateBill,
} from '@/services/billService';
import {
  createTransaction,
  deleteTransactionCascade,
  getTransaction,
  updateTransaction,
} from '@/services/transactionService';
import {
  decrementStockQuantity,
  getAllStock,
  incrementStockQuantity,
} from '@/services/stockService';
import type { Stock } from '@/types';
import { now } from '@/utils/date';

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
  const insets = useSafeAreaInsets();
  const { customerId, transactionId, type } = useLocalSearchParams<{
    customerId?: string;
    transactionId?: string;
    type?: string;
  }>();

  const isEditing = !!transactionId;
  const [billNumber, setBillNumber] = useState(generateBillNumber());
  const [billType, setBillType] = useState<'gave' | 'got'>(type === 'gave' ? 'gave' : 'got');
  const [stockItems, setStockItems] = useState<Stock[]>([]);
  const [billItems, setBillItems] = useState<BillItemEntry[]>([]);
  const [itemName, setItemName] = useState('');
  const [showItemModal, setShowItemModal] = useState(false);
  const [itemSearch, setItemSearch] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [totalAmount, setTotalAmount] = useState('0');
  const [details, setDetails] = useState('');
  const [billId, setBillId] = useState<string | null>(null);
  const [txnCustomerId, setTxnCustomerId] = useState<string | null>(null);
  const [oldStockQty, setOldStockQty] = useState<Record<string, number>>({});
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <Text className="text-base font-bold text-black">{isEditing ? 'Edit Bill' : 'Create Bill'}</Text>
      ),
      headerTitleAlign: 'center',
      headerLeft: () => (
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={() => {
            Keyboard.dismiss();
            setMenuVisible(true);
          }}
          hitSlop={8}
        >
          <Ionicons name="ellipsis-vertical" size={22} color="#000000" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, router, isEditing]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const stock = await getAllStock();
        if (!active) return;
        setStockItems(stock);

        if (!transactionId) return;

        const txn = await getTransaction(transactionId);
        if (!active || !txn) return;
        setBillType(txn.type);
        setTxnCustomerId(txn.customerId);

        if (txn.relatedBillId) {
          const [bill, items] = await Promise.all([
            getBill(txn.relatedBillId),
            getBillItems(txn.relatedBillId),
          ]);
          if (!active) return;
          setBillId(txn.relatedBillId);
          if (bill) {
            setBillNumber(bill.billNumber);
          }
          setBillItems(
            items.map((bi) => ({
              id: bi.id,
              name: bi.name,
              quantity: String(bi.quantity),
              price: String(bi.price),
              stockId: bi.stockId ?? undefined,
            }))
          );
          setTotalAmount(bill ? String(bill.totalAmount) : String(txn.amount));
          setDetails(txn.note ?? bill?.notes ?? '');
          setOldStockQty(
            items.reduce<Record<string, number>>((acc, bi) => {
              if (bi.stockId) {
                acc[bi.stockId] = (acc[bi.stockId] ?? 0) + bi.quantity;
              }
              return acc;
            }, {})
          );
        } else {
          setTotalAmount(String(txn.amount));
          setDetails(txn.note ?? '');
        }
      } catch (e) {
        console.error('Failed to load initial data', e);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [transactionId]);

  const recalcTotal = (items: BillItemEntry[]) => {
    const sum = items.reduce((s, i) => s + parseFloat(i.quantity) * parseFloat(i.price), 0);
    setTotalAmount(sum.toFixed(2));
  };

  const startEditItem = (item: BillItemEntry) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setQuantity(item.quantity);
    setPrice(item.price);
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setItemName('');
    setQuantity('1');
    setPrice('');
  };

  const handleSelectItem = (stock: Stock) => {
    const existing = billItems.find((b) => b.name.toLowerCase() === stock.name.toLowerCase());
    if (existing) {
      startEditItem(existing);
      setShowItemModal(false);
      return;
    }
    setEditingItemId(null);
    setItemName(stock.name);
    setQuantity('1');
    setPrice(stock.sellingPrice?.toString() ?? stock.costPrice?.toString() ?? '');
    setShowItemModal(false);
  };

  const handleSelectCustomItem = (name: string) => {
    const existing = billItems.find((b) => b.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      startEditItem(existing);
      setShowItemModal(false);
      return;
    }
    setEditingItemId(null);
    setItemName(name);
    setPrice('');
    setShowItemModal(false);
  };

  const handleAddItem = () => {
    const name = itemName.trim();
    if (!name) {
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

    const stockMatch = stockItems.find((s) => s.name.toLowerCase() === name.toLowerCase());
    const available = stockMatch ? stockMatch.quantity + (oldStockQty[stockMatch.id] ?? 0) : 0;
    if (stockMatch && parseFloat(quantity) > available) {
      Alert.alert(
        'Insufficient stock',
        `Only ${available} ${stockMatch.unit ?? 'pc'} of "${stockMatch.name}" available in stock`
      );
      return;
    }

    if (editingItemId) {
      const next = billItems.map((b) =>
        b.id === editingItemId
          ? { ...b, name, quantity, price, stockId: stockMatch?.id }
          : b
      );
      setBillItems(next);
      recalcTotal(next);
      setEditingItemId(null);
      setItemName('');
      setQuantity('1');
      setPrice('');
      return;
    }

    const existing = billItems.find((b) => b.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      startEditItem(existing);
      Alert.alert(
        'Already added',
        `"${existing.name}" is already in this bill. Its values are prefilled — press Update Item to modify.`
      );
      return;
    }

    const entry: BillItemEntry = {
      id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      name,
      quantity,
      price,
      stockId: stockMatch?.id,
    };
    const next = [...billItems, entry];
    setBillItems(next);
    recalcTotal(next);
    setItemName('');
    setQuantity('1');
    setPrice('');
  };

  const handleRemoveItem = (id: string) => {
    const next = billItems.filter((item) => item.id !== id);
    setBillItems(next);
    if (editingItemId === id) {
      setEditingItemId(null);
      setItemName('');
      setQuantity('1');
      setPrice('');
    }
    recalcTotal(next);
  };

  const handleSaveBill = async () => {
    const effectiveCustomerId = customerId ?? txnCustomerId;
    if (!effectiveCustomerId) {
      Alert.alert('Error', 'Customer ID missing');
      return;
    }
    const amount = parseFloat(totalAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    const note = details.trim() || billNumber;

    try {
      if (isEditing && transactionId) {
        if (billId) {
          const oldItems = await getBillItems(billId);
          for (const oi of oldItems) {
            if (oi.stockId) {
              await incrementStockQuantity(oi.stockId, oi.quantity);
            }
          }
          await updateBill(billId, { totalAmount: amount, notes: details.trim() || null });
          await deleteBillItems(billId);
        }
        for (const item of billItems) {
          const itemTotal = parseFloat(item.quantity) * parseFloat(item.price);
          if (billId) {
            await createBillItem({
              billId,
              stockId: item.stockId ?? null,
              name: item.name,
              quantity: parseFloat(item.quantity),
              price: parseFloat(item.price),
              total: itemTotal,
            });
          }
          if (item.stockId) {
            await decrementStockQuantity(item.stockId, parseFloat(item.quantity));
          }
        }
        await updateTransaction(transactionId, { type: billType, amount, note });
        router.back();
        return;
      }

      const bill = await createBill({
        billNumber,
        customerId: effectiveCustomerId,
        supplierName: null,
        totalAmount: amount,
        amountPaid: 0,
        status: 'pending',
        date: now(),
        notes: details.trim() || null,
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
        if (item.stockId) {
          await decrementStockQuantity(item.stockId, parseFloat(item.quantity));
        }
      }

      await createTransaction({
        customerId: effectiveCustomerId,
        type: billType,
        amount,
        note,
        date: now(),
        relatedBillId: bill.id,
      });

      router.back();
    } catch (e) {
      console.error('Failed to save bill', e);
      Alert.alert('Error', 'Failed to save bill');
    }
  };

  const handleDeleteBill = () => {
    setMenuVisible(false);
    if (!transactionId) return;
    Alert.alert('Delete Entry', 'Delete this bill and transaction? Stock will be restored.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTransactionCascade(transactionId);
            router.back();
          } catch (e) {
            console.error('Failed to delete entry', e);
            Alert.alert('Error', 'Failed to delete entry');
          }
        },
      },
    ]);
  };

  const today = (() => {
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  })();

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

        {/* Amount + Details */}
        <Card className="mx-3 mb-3 p-3">
          <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-2">Amount</Text>
          <TextInput
            className="border border-gray-200 rounded-lg px-3 py-2 text-base text-black"
            placeholder="0.00"
            placeholderTextColor="#9E9E9E"
            value={totalAmount}
            onChangeText={setTotalAmount}
            keyboardType="numeric"
          />
          <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-2 mt-4">Enter Details</Text>
          <TextInput
            className="border border-gray-200 rounded-lg px-3 py-2 text-base text-black"
            placeholder="Add a note for this entry..."
            placeholderTextColor="#9E9E9E"
            value={details}
            onChangeText={setDetails}
            multiline
          />
        </Card>

        {/* Add Items Builder (optional) */}
        <Card className="mx-3 mb-3 p-3">
          <Text className="text-sm font-semibold text-black mb-2">Add Items</Text>

          <TouchableOpacity
            className="flex-row items-center justify-between border border-gray-200 rounded-lg px-3 py-2 mb-2"
            onPress={() => {
              Keyboard.dismiss();
              setItemSearch('');
              setShowItemModal(true);
            }}
            activeOpacity={0.7}
          >
            {itemName ? (
              <Text className="text-base text-black">{itemName}</Text>
            ) : (
              <Text className="text-base text-gray-400">Select item from stock</Text>
            )}
            <Ionicons name="chevron-down" size={18} color="#9E9E9E" />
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

          {editingItemId ? (
            <View className="flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 mb-2">
              <Text className="text-sm text-black flex-1">
                Editing: {itemName || 'item'}
              </Text>
              <TouchableOpacity onPress={handleCancelEdit} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color="#616161" />
              </TouchableOpacity>
            </View>
          ) : null}

          <Button
            title={editingItemId ? 'Update Item' : 'Add to Bill'}
            variant="primary"
            size="md"
            fullWidth
            icon={
              <Ionicons
                name={editingItemId ? 'create-outline' : 'add'}
                size={18}
                color="#FFFFFF"
              />
            }
            iconPosition="left"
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
                  <TouchableOpacity
                    key={item.id}
                    className={[
                      'flex-row items-center justify-between p-3 border-b border-gray-100',
                      editingItemId === item.id ? 'bg-gray-50' : '',
                    ].join(' ')}
                    onPress={() => startEditItem(item)}
                    activeOpacity={0.7}
                  >
                    <View className="flex-1 gap-0.5">
                      <Text className="text-base font-semibold text-black">{item.name}</Text>
                      <Text className="text-sm text-gray-600">
                        {item.quantity} x Rs{parseFloat(item.price).toFixed(2)}
                      </Text>
                    </View>
                    <Text className="text-base font-semibold text-black mx-3">Rs{itemTotal.toFixed(2)}</Text>
                    <TouchableOpacity
                      className="p-1"
                      onPress={() => startEditItem(item)}
                      hitSlop={8}
                    >
                      <Ionicons name="create-outline" size={18} color="#616161" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="p-1"
                      onPress={() => handleRemoveItem(item.id)}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color="#616161" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View className="flex-row items-center gap-2 px-3 py-3 border-t border-gray-200 bg-white">
        <View className="flex-1">
          <Button
            title={isEditing ? 'Update Bill' : 'Save Bill'}
            variant="primary"
            fullWidth
            icon={<Ionicons name="save-outline" size={18} color="#FFFFFF" />}
            iconPosition="left"
            onPress={handleSaveBill}
          />
        </View>
      </View>

      {/* Actions Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <TouchableOpacity
            className="flex-1"
            onPress={() => setMenuVisible(false)}
            activeOpacity={1}
          />
          <View className="bg-white rounded-t-2xl p-4 pb-8">
            {isEditing ? (
              <>
                <Text className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
                  {billNumber}
                </Text>
                <TouchableOpacity
                  className="flex-row items-center gap-3 py-3"
                  onPress={handleDeleteBill}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={20} color="#DC2626" />
                  <Text className="text-base text-red-600">Delete Bill</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
                Bill options
              </Text>
            )}
            <TouchableOpacity
              className="bg-gray-100 rounded-lg py-3 items-center mt-2"
              onPress={() => setMenuVisible(false)}
              activeOpacity={0.7}
            >
              <Text className="text-base font-medium text-black">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Item Selection Modal */}
      <Modal
        visible={showItemModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowItemModal(false)}
      >
        <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
          <View className="flex-row items-center justify-between px-3 py-2 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowItemModal(false)} hitSlop={8}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
            <Text className="text-base font-semibold text-black">Select Item</Text>
            <View className="w-6" />
          </View>
          <View className="px-3 py-3">
            <SearchInput
              placeholder="Search saved items or type new..."
              value={itemSearch}
              onChangeText={setItemSearch}
            />
          </View>
          <FlatList
            data={stockItems.filter((s) =>
              s.name.toLowerCase().includes(itemSearch.trim().toLowerCase())
            )}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                className="p-3 border-b border-gray-100"
                onPress={() => handleSelectItem(item)}
              >
                <View>
                  <Text className="text-base font-semibold text-black mb-0.5">{item.name}</Text>
                  <Text className="text-sm text-gray-600">
                    Stock: {item.quantity} {item.unit ?? 'pc'} • Rs{item.sellingPrice ?? 0}
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              itemSearch.trim() &&
              !stockItems.some(
                (s) => s.name.toLowerCase() === itemSearch.trim().toLowerCase()
              ) ? (
                <TouchableOpacity
                  className="flex-row items-center gap-2 p-3 border-b border-gray-200 bg-gray-50"
                  onPress={() => handleSelectCustomItem(itemSearch.trim())}
                  activeOpacity={0.7}
                >
                  <Ionicons name="add-circle-outline" size={20} color="#000000" />
                  <Text className="text-base text-black">
                    Use &ldquo;{itemSearch.trim()}&rdquo; as new item
                  </Text>
                </TouchableOpacity>
              ) : null
            }
            ListEmptyComponent={
              <View className="items-center justify-center py-10 gap-2">
                <Ionicons name="cube-outline" size={32} color="#E0E0E0" />
                <Text className="text-sm text-gray-600">No items found</Text>
              </View>
            }
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
}