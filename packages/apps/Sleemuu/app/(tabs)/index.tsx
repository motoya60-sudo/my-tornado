import {
  useHealthkitAuthorization,
  useMostRecentQuantitySample,
} from '@kingstinct/react-native-healthkit';
import React, { useEffect, useState } from 'react';
import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import AppleSignInButton from '../../components/AppleSignInButton';
import { getAffection as apiGetAffection, updateAffection as apiUpdateAffection } from '../../lib/api';
// Game Center disabled

function RecentBloodGlucose() {
  const sample = useMostRecentQuantitySample('HKQuantityTypeIdentifierBloodGlucose');

  return (
    <>
      {sample ? (
        <Text>
          最新の血糖値: {sample.quantity} {sample.unit}
        </Text>
      ) : (
        <Text>データがありません</Text>
      )}
    </>
  );
}

export default function HealthDataScreen() {
  // 1. 権限を管理するフック
  const [authorizationStatus, requestAuthorization] = useHealthkitAuthorization([
    'HKQuantityTypeIdentifierBloodGlucose',
  ]);

  // 画面内の再取得を行うためのキー
  const [refreshKey, setRefreshKey] = useState(0);
  const [affection, setAffection] = useState<number | null>(null);
  const authorizationStatusString = String(authorizationStatus);
  const isAuthorized = authorizationStatusString === 'sharingAuthorized';

  useEffect(() => {
    (async () => {
      try {
        // Game Center disabled
        const v = await apiGetAffection();
        setAffection(v);
      } catch {
        // ignore
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>Appleでサインイン</Text>
        <AppleSignInButton />
      </View>
      <View style={styles.section}>
        <Text style={styles.title}>1. 権限の状態</Text>
        <Text>Authorization Status: {authorizationStatus}</Text>

        {isAuthorized ? (
          <Button onPress={() => setRefreshKey((v) => v + 1)} title="権限あり：データを更新" />
        ) : (
          <Button onPress={requestAuthorization} title="血糖値の権限をリクエスト" />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.title}>2. 最新のデータ</Text>

        {isAuthorized ? (
          // refreshKey を key に与えることで、再マウント -> フェッチを促す
          <View key={refreshKey}>
            <RecentBloodGlucose />
            <View style={{ height: 12 }} />
            <Button title="最新データを再取得" onPress={() => setRefreshKey((v) => v + 1)} />
          </View>
        ) : (
          <Text>権限がありません（まずは権限を許可してください）</Text>
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.title}>好感度</Text>
        <Text>現在: {affection ?? '-'} / 100</Text>
        <View style={{ height: 8 }} />
        <Button title="+5" onPress={async () => { try { const v = await apiUpdateAffection({ delta: 5 }); setAffection(v); } catch (e) { Alert.alert('Affection', String(e)); } }} />
        <View style={{ height: 8 }} />
        <Button title="-3" onPress={async () => { try { const v = await apiUpdateAffection({ delta: -3 }); setAffection(v); } catch (e) { Alert.alert('Affection', String(e)); } }} />
        <View style={{ height: 8 }} />
        <Button title="50に設定" onPress={async () => { try { const v = await apiUpdateAffection({ set: 50 }); setAffection(v); } catch (e) { Alert.alert('Affection', String(e)); } }} />
      </View>
      
      <View style={styles.section}>
        <Text style={styles.title}>VRM Viewer</Text>
        <Button title="VRM Viewerを開く" onPress={() => {
          // This button is for demonstration purposes.
          // In a real app, you would navigate to the explore tab.
          // For now, it just alerts the user to manually switch.
          Alert.alert('VRM Viewer', 'VRM Viewerは手動でタブを切り替えてください。');
        }} />
      </View>
      
      {/* Game Center section disabled */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});