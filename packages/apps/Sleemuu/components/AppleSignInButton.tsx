import * as AppleAuthentication from 'expo-apple-authentication';
import React, { useCallback } from 'react';
import { Alert, Button, Platform, View } from 'react-native';
import { signInWithApple } from '../lib/api';

type Props = {
  onSuccess?: (credentials: unknown) => void;
  onError?: (error: unknown) => void;
};

export default function AppleSignInButton({ onSuccess, onError }: Props) {
  const handlePress = useCallback(async () => {
    try {
      if (Platform.OS !== 'ios') {
        Alert.alert('Appleでサインイン', 'このプラットフォームでは未対応です。');
        return;
      }

      const available = await AppleAuthentication.isAvailableAsync();
      if (!available) {
        Alert.alert('Appleでサインイン', 'このデバイスでは利用できません。');
        return;
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      const identityToken = credential.identityToken;
      if (!identityToken) throw new Error('No identityToken');
      await signInWithApple(identityToken, {
        givenName: credential.fullName?.givenName ?? undefined,
        familyName: credential.fullName?.familyName ?? undefined,
      });

      onSuccess?.(credential);
      Alert.alert('Appleでサインイン', 'サインインに成功しました。');
    } catch (error) {
      onError?.(error);
      Alert.alert('Appleでサインイン', 'サインインに失敗しました。');
    }
  }, [onError, onSuccess]);

  return (
    <View>
      <Button title="Appleでサインイン" onPress={handlePress} />
    </View>
  );
}


