import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';

const CATEGORY_OPTIONS = ['Groceries', 'Electronics', 'Hardware'];
const UNIT_OPTIONS = ['kg', 'pcs', 'box', 'liter', 'meter'];

export interface StockFormValues {
  name: string;
  category: string;
  unit: string;
  quantity: string;
  price: string;
}

interface StockFormProps {
  initialValues?: Partial<StockFormValues>;
  submitLabel: string;
  onSubmit: (values: StockFormValues) => Promise<void> | void;
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      className={[
        'px-4 py-2 rounded-full border',
        selected ? 'bg-black border-black' : 'bg-white border-gray-300',
      ].join(' ')}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text className={selected ? 'text-sm font-medium text-white' : 'text-sm font-medium text-black'}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function StockForm({ initialValues, submitLabel, onSubmit }: StockFormProps) {
  const initialUnit = initialValues?.unit ?? '';
  const initialCategory = initialValues?.category ?? '';

  const [name, setName] = useState(initialValues?.name ?? '');
  const [category, setCategory] = useState(CATEGORY_OPTIONS.includes(initialCategory) ? initialCategory : '');
  const [showCustomCategory, setShowCustomCategory] = useState(
    initialCategory !== '' && !CATEGORY_OPTIONS.includes(initialCategory)
  );
  const [customCategory, setCustomCategory] = useState(
    initialCategory !== '' && !CATEGORY_OPTIONS.includes(initialCategory) ? initialCategory : ''
  );
  const [unit, setUnit] = useState(UNIT_OPTIONS.includes(initialUnit) ? initialUnit : '');
  const [showCustomUnit, setShowCustomUnit] = useState(
    initialUnit !== '' && !UNIT_OPTIONS.includes(initialUnit)
  );
  const [customUnit, setCustomUnit] = useState(
    initialUnit !== '' && !UNIT_OPTIONS.includes(initialUnit) ? initialUnit : ''
  );
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? '');
  const [price, setPrice] = useState(initialValues?.price ?? '');
  const [saving, setSaving] = useState(false);

  const finalUnit = showCustomUnit ? customUnit.trim() : unit;

  const handleSelectCategory = (value: string) => {
    if (value === 'custom') {
      setShowCustomCategory(true);
      setCategory('');
      return;
    }
    setShowCustomCategory(false);
    setCustomCategory('');
    setCategory(value);
  };

  const handleSelectUnit = (value: string) => {
    if (value === 'custom') {
      setShowCustomUnit(true);
      setUnit('');
      return;
    }
    setShowCustomUnit(false);
    setCustomUnit('');
    setUnit(value);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter an item name');
      return;
    }
    const finalCategory = showCustomCategory ? customCategory.trim() : category;
    const finalUnit = showCustomUnit ? customUnit.trim() : unit;
    if (!finalUnit) {
      Alert.alert('Error', 'Please select a unit');
      return;
    }
    const qty = parseFloat(quantity);
    if (quantity.trim() === '' || isNaN(qty) || qty < 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }
    const salePrice = parseFloat(price);
    if (!price.trim() || isNaN(salePrice) || salePrice <= 0) {
      Alert.alert('Error', 'Please enter a valid sale price');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        category: finalCategory,
        unit: finalUnit,
        quantity: quantity.trim(),
        price: price.trim(),
      });
    } catch (e) {
      console.error('Failed to save stock item', e);
      Alert.alert('Error', 'Failed to save item');
      setSaving(false);
    }
  };

  return (
    <>
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-5 gap-4">
          {/* Item Name */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Item Name</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 text-base text-black"
              placeholder="e.g., Premium Rice"
              placeholderTextColor="#9E9E9E"
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Category */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Category</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((option) => {
                const selected = !showCustomCategory && category === option;
                return (
                  <Chip key={option} label={option} selected={selected} onPress={() => handleSelectCategory(option)} />
                );
              })}
              <Chip label="Custom" selected={showCustomCategory} onPress={() => handleSelectCategory('custom')} />
            </View>
            {showCustomCategory && (
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base text-black mt-3"
                placeholder="e.g., Stationery"
                placeholderTextColor="#9E9E9E"
                value={customCategory}
                onChangeText={setCustomCategory}
              />
            )}
          </View>

          {/* Unit */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Unit</Text>
            <View className="flex-row flex-wrap gap-2">
              {UNIT_OPTIONS.map((option) => {
                const selected = !showCustomUnit && unit === option;
                return (
                  <Chip key={option} label={option} selected={selected} onPress={() => handleSelectUnit(option)} />
                );
              })}
              <Chip label="Custom" selected={showCustomUnit} onPress={() => handleSelectUnit('custom')} />
            </View>
            {showCustomUnit && (
              <TextInput
                className="border border-gray-300 rounded-lg p-3 text-base text-black mt-3"
                placeholder="e.g., dozen"
                placeholderTextColor="#9E9E9E"
                value={customUnit}
                onChangeText={setCustomUnit}
                autoCapitalize="none"
              />
            )}
          </View>

          {/* Quantity */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">
              Quantity {finalUnit ? `(${finalUnit})` : ''}
            </Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 text-base text-black"
              placeholder="0"
              placeholderTextColor="#9E9E9E"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
          </View>

          {/* Sale Price */}
          <View>
            <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">Sale Price (₹)</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 text-base text-black"
              placeholder="0.00"
              placeholderTextColor="#9E9E9E"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Button */}
      <View className="border-t border-gray-200 bg-white px-4 py-3">
        <TouchableOpacity
          className={['bg-black py-4 rounded-xl items-center justify-center', saving ? 'opacity-50' : ''].join(' ')}
          onPress={handleSubmit}
          disabled={saving}
          activeOpacity={0.7}
        >
          <Text className="text-base font-semibold text-white">{submitLabel}</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}