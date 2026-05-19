import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

const C = { teal: '#00C9A7', bg: '#F2F4F8', text: '#1C1C2E', sub: '#8B8FA8' };

export default function BarcodeScanner({ visible, onScanned, onClose }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null); // { barcode, type }

  const handleBarcode = ({ data, type }) => {
    if (scanned) return;

    console.log('[Scanner] Raw scan — type:', type, '| value:', data);
    setDebugInfo({ barcode: data, type });
    setScanned(true);
    onScanned(data);
  };

  React.useEffect(() => {
    if (visible) {
      setScanned(false);
      setDebugInfo(null);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.container}>
        {!permission ? (
          <View style={s.center}>
            <ActivityIndicator color={C.teal} size="large" />
          </View>
        ) : !permission.granted ? (
          <View style={s.center}>
            <Ionicons name="camera-outline" size={56} color={C.sub} />
            <Text style={s.permTitle}>Camera access needed</Text>
            <Text style={s.permSub}>To scan product barcodes</Text>
            <TouchableOpacity style={s.permBtn} onPress={requestPermission}>
              <Text style={s.permBtnTxt}>Allow Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} style={{ marginTop: 12 }}>
              <Text style={{ color: C.sub, fontSize: 15 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              onBarcodeScanned={scanned ? undefined : handleBarcode}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
              }}
            />

            {/* Top bar */}
            <View style={s.topBar}>
              <TouchableOpacity onPress={onClose} hitSlop={12} style={s.closeBtn}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
              <Text style={s.topTitle}>Scan Barcode</Text>
              <View style={{ width: 40 }} />
            </View>

            {/* Scan frame */}
            <View style={s.middle}>
              <View style={s.frame}>
                <View style={[s.corner, s.tl]} />
                <View style={[s.corner, s.tr]} />
                <View style={[s.corner, s.bl]} />
                <View style={[s.corner, s.br]} />
              </View>
            </View>

            {/* Bottom — hint or scanned debug info */}
            <View style={s.bottom}>
              {scanned && debugInfo ? (
                <View style={s.debugBox}>
                  <ActivityIndicator color={C.teal} size="small" style={{ marginBottom: 6 }} />
                  <Text style={s.debugLabel}>Scanned</Text>
                  <Text style={s.debugBarcode}>{debugInfo.barcode}</Text>
                  <Text style={s.debugType}>Type: {debugInfo.type}</Text>
                  <Text style={s.debugApiUrl}>
                    Checking: /api/v2/product/{debugInfo.barcode}.json
                  </Text>
                </View>
              ) : (
                <Text style={s.hint}>
                  Point the camera at a product barcode (EAN-13 / UPC-A)
                </Text>
              )}

              {/* Retry button if scanned but waiting */}
              {scanned && (
                <TouchableOpacity style={s.retryBtn} onPress={() => { setScanned(false); setDebugInfo(null); }}>
                  <Text style={s.retryTxt}>Scan again</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const CORNER = 26;
const BORDER = 3;

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1, backgroundColor: C.bg,
    alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 32,
  },
  permTitle: { fontSize: 20, fontWeight: '700', color: C.text, textAlign: 'center' },
  permSub: { fontSize: 15, color: C.sub, textAlign: 'center' },
  permBtn: {
    backgroundColor: C.teal, borderRadius: 14,
    paddingHorizontal: 32, paddingVertical: 15, marginTop: 8,
  },
  permBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },

  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  topTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },

  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 280, height: 180, backgroundColor: 'rgba(0,201,167,0.05)' },

  corner: { position: 'absolute', width: CORNER, height: CORNER },
  tl: { top: 0, left: 0, borderTopWidth: BORDER, borderLeftWidth: BORDER, borderColor: C.teal, borderTopLeftRadius: 6 },
  tr: { top: 0, right: 0, borderTopWidth: BORDER, borderRightWidth: BORDER, borderColor: C.teal, borderTopRightRadius: 6 },
  bl: { bottom: 0, left: 0, borderBottomWidth: BORDER, borderLeftWidth: BORDER, borderColor: C.teal, borderBottomLeftRadius: 6 },
  br: { bottom: 0, right: 0, borderBottomWidth: BORDER, borderRightWidth: BORDER, borderColor: C.teal, borderBottomRightRadius: 6 },

  bottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    alignItems: 'center', paddingBottom: 50, paddingTop: 20, paddingHorizontal: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    gap: 10,
  },
  hint: { color: 'rgba(255,255,255,0.85)', fontSize: 15, textAlign: 'center' },

  debugBox: {
    alignItems: 'center', gap: 3, width: '100%',
    backgroundColor: 'rgba(0,201,167,0.15)', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: 'rgba(0,201,167,0.4)',
  },
  debugLabel: { color: C.teal, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  debugBarcode: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 2 },
  debugType: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  debugApiUrl: { color: 'rgba(255,255,255,0.5)', fontSize: 11, textAlign: 'center' },

  retryBtn: {
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 10,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  retryTxt: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
