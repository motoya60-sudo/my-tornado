import {
  useHealthkitAuthorization,
  useMostRecentQuantitySample,
} from '@kingstinct/react-native-healthkit';
// 型としてのみ利用できる場合は、値として利用できる定数や列挙型を明示的にインポート
import React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function HealthDataScreen() {
  // 1. 権限を管理するフック
  //    authorizationStatusには現在の権限状態が入る
  const [authorizationStatus, requestAuthorization] = useHealthkitAuthorization([
    'HKQuantityTypeIdentifierBloodGlucose',
  ]);

  // 2. データを管理するフック
  //    sampleには最新の血糖値データが入る（データがな い・権限がない場合はnull）
  const sample = useMostRecentQuantitySample('HKQuantityTypeIdentifierBloodGlucose');

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>1. 権限の状態</Text>
        <Text>Authorization Status: {authorizationStatus}</Text>
        <Button
          onPress={requestAuthorization}
          title="血糖値の権限をリクエスト"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.title}>2. 最新のデータ</Text>
        {sample ? (
          <Text>
            最新の血糖値: {sample.quantity} {sample.unit}
          </Text>
        ) : (
          <Text>データがありません（または権限がありません）</Text>
        )}
      </View>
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