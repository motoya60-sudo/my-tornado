import React from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import VRMViewer from '../../components/VRMViewer';

export default function ExploreScreen() {
	console.log('ExploreScreen: Component rendered');
	
	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.viewerContainer}>
				{/* 画面上のUIは設けず、外部引数で制御する設計 */}
				<VRMViewer gesture="NEUTRAL" />
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#111',
	},
	viewerContainer: {
		flex: 1,
	},
  // No local controls
});
 
