import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const HOURS = Array.from({ length: 24 }, (_, i) => 
  i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`
);

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function fmtDateTime(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = date.getHours();
  const min = String(date.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${y}-${m}-${d} ${h12}:${min} ${ampm}`;
}

interface DatePickerProps {
  visible: boolean;
  title: string;
  value: Date;
  minDate?: Date;
  onConfirm: (date: Date) => void;
  onClose: () => void;
  colors: any;
}

function SpinRow({ 
  label, 
  value, 
  onDec, 
  onInc, 
  colors 
}: { 
  label: string; 
  value: string; 
  onDec: () => void; 
  onInc: () => void; 
  colors: any;
}) {
  return (
    <View style={dpStyles.spinRow}>
      <Text style={[dpStyles.spinLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <View style={dpStyles.spinControls}>
        <TouchableOpacity
          style={[dpStyles.spinBtn, { borderColor: colors.border }]}
          onPress={onDec}
        >
          <Ionicons name="chevron-down" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[dpStyles.spinValue, { color: colors.foreground }]}>
          {value}
        </Text>
        <TouchableOpacity
          style={[dpStyles.spinBtn, { borderColor: colors.border }]}
          onPress={onInc}
        >
          <Ionicons name="chevron-up" size={20} color={colors.foreground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function DatePickerModal({ 
  visible, 
  title, 
  value, 
  minDate, 
  onConfirm, 
  onClose, 
  colors 
}: DatePickerProps) {
  const [year, setYear] = useState(value.getFullYear());
  const [month, setMonth] = useState(value.getMonth());
  const [day, setDay] = useState(value.getDate());
  const [hour, setHour] = useState(value.getHours());
  const [minute, setMinute] = useState(value.getMinutes());

  function clampDay(d: number, m: number, y: number) {
    return Math.min(d, daysInMonth(y, m));
  }

  function changeMonth(delta: number) {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m);
    setYear(y);
    setDay(clampDay(day, m, y));
  }

  function changeYear(delta: number) {
    const y = year + delta;
    setYear(y);
    setDay(clampDay(day, month, y));
  }

  function changeDay(delta: number) {
    const max = daysInMonth(year, month);
    setDay(d => Math.min(max, Math.max(1, d + delta)));
  }

  function changeHour(delta: number) {
    setHour(h => {
      let newHour = h + delta;
      if (newHour < 0) newHour = 23;
      if (newHour > 23) newHour = 0;
      return newHour;
    });
  }

  function changeMinute(delta: number) {
    setMinute(m => {
      let newMinute = m + delta * 5; // Jump by 5 minutes
      if (newMinute < 0) newMinute = 55;
      if (newMinute > 59) newMinute = 0;
      return newMinute;
    });
  }

  function handleConfirm() {
    const chosen = new Date(year, month, day, hour, minute, 0, 0);
    
    // Check min date
    if (minDate) {
      const minDateTime = new Date(minDate);
      // If minDate is today, check time as well
      const today = new Date();
      if (minDateTime < today) {
        // If minDate is in the past, use today
        const now = new Date();
        if (chosen < now) {
          Alert.alert('Invalid Date', 'Please choose a date and time in the future');
          return;
        }
      } else if (chosen < minDateTime) {
        Alert.alert('Invalid Date', 'Please choose a date on or after ' + fmtDateTime(minDateTime));
        return;
      }
    }
    
    onConfirm(chosen);
    onClose();
  }

  const formatDate = (y: number, m: number, d: number) => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  const formatTime = (h: number, min: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(min).padStart(2, '0')} ${ampm}`;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={dpStyles.overlay}>
        <View style={[dpStyles.sheet, { backgroundColor: colors.background, borderColor: colors.border }]}>
          <Text style={[dpStyles.title, { color: colors.foreground }]}>{title}</Text>

          {/* Date Section */}
          <View style={dpStyles.section}>
            <Text style={[dpStyles.sectionLabel, { color: colors.foreground }]}>Date</Text>
            <View style={dpStyles.dateRow}>
              {/* Year */}
              <SpinRow
                label="Year"
                value={String(year)}
                onDec={() => changeYear(-1)}
                onInc={() => changeYear(1)}
                colors={colors}
              />
              {/* Month */}
              <SpinRow
                label="Month"
                value={MONTHS[month]!}
                onDec={() => changeMonth(-1)}
                onInc={() => changeMonth(1)}
                colors={colors}
              />
              {/* Day */}
              <SpinRow
                label="Day"
                value={String(day)}
                onDec={() => changeDay(-1)}
                onInc={() => changeDay(1)}
                colors={colors}
              />
            </View>
          </View>

          {/* Time Section */}
          <View style={dpStyles.section}>
            <Text style={[dpStyles.sectionLabel, { color: colors.foreground }]}>Time</Text>
            <View style={dpStyles.timeRow}>
              {/* Hour */}
              <SpinRow
                label="Hour"
                value={formatTime(hour, minute)}
                onDec={() => changeHour(-1)}
                onInc={() => changeHour(1)}
                colors={colors}
              />
              {/* Minute */}
              <SpinRow
                label="Minute"
                value={String(minute).padStart(2, '0')}
                onDec={() => changeMinute(-1)}
                onInc={() => changeMinute(1)}
                colors={colors}
              />
            </View>
          </View>

          {/* Preview */}
          <View style={[dpStyles.preview, { backgroundColor: colors.secondary }]}>
            <Ionicons name="calendar-outline" size={16} color={colors.primary} />
            <Text style={[dpStyles.previewText, { color: colors.primary }]}>
              {formatDate(year, month, day)} at {formatTime(hour, minute)}
            </Text>
          </View>

          <View style={dpStyles.actions}>
            <TouchableOpacity style={[dpStyles.cancelBtn, { borderColor: colors.border }]} onPress={onClose}>
              <Text style={[dpStyles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[dpStyles.confirmBtn, { backgroundColor: colors.primary }]}
              onPress={handleConfirm}
            >
              <Text style={dpStyles.confirmText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const dpStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheet: {
    width: '90%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  spinRow: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  spinLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textTransform: 'uppercase',
  },
  spinControls: {
    alignItems: 'center',
    gap: 4,
  },
  spinBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinValue: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    minWidth: 40,
    textAlign: 'center',
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  previewText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  confirmBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
});