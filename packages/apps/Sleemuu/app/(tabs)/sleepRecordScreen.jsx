import React, { useEffect, useState } from "react";
import { Image, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from 'react-native-linear-gradient';
import {
    calculateSleepDuration,
    calculateSleepQuality,
    formatSleepDuration,
    formatTime,
    getDashboard
} from '../../lib/api';

export default (props) => {
	const [dashboardData, setDashboardData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [isUsingMockData, setIsUsingMockData] = useState(false);

	useEffect(() => {
		loadDashboardData();
	}, []);

	const loadDashboardData = async () => {
		try {
			setLoading(true);
			const data = await getDashboard();
			setDashboardData(data);
			// ダミーデータが使用されているかどうかを判定
			// mockDashboardDataのIDと比較して判定
			setIsUsingMockData(data?.last_sleep_record?.id === "mock-sleep-record-1");
		} catch (err) {
			console.error('Failed to load dashboard data:', err);
			// エラーが発生した場合はダミーデータを使用
			const mockData = await getDashboard(); // この呼び出しはダミーデータを返す
			setDashboardData(mockData);
			setIsUsingMockData(true);
		} finally {
			setLoading(false);
		}
	};

	const onRefresh = async () => {
		setRefreshing(true);
		try {
			const data = await getDashboard();
			setDashboardData(data);
			setIsUsingMockData(data?.last_sleep_record?.id === "mock-sleep-record-1");
		} catch (err) {
			console.error('Failed to refresh dashboard data:', err);
			const mockData = await getDashboard();
			setDashboardData(mockData);
			setIsUsingMockData(true);
		} finally {
			setRefreshing(false);
		}
	};

	// 今日の日付を取得
	const getTodayDate = () => {
		const today = new Date();
		const month = today.getMonth() + 1;
		const date = today.getDate();
		const dayOfWeek = ['日', '月', '火', '水', '木', '金', '土'][today.getDay()];
		return `${month}月${date}日（${dayOfWeek}）`;
	};

	// 睡眠記録からデータを取得
	const getSleepData = () => {
		if (!dashboardData?.last_sleep_record) {
			return {
				sleepDuration: null,
				sleepQuality: null,
				bedtime: null,
				sleepTimeRange: null
			};
		}

		const record = dashboardData.last_sleep_record;
		const sleepDuration = calculateSleepDuration(record);
		const sleepQuality = calculateSleepQuality(record);
		const bedtime = formatTime(record.healthkit_data.in_bed_start);
		const wakeTime = formatTime(record.healthkit_data.in_bed_end);
		const sleepTimeRange = bedtime && wakeTime ? `${bedtime} - ${wakeTime}` : null;

		return {
			sleepDuration: formatSleepDuration(sleepDuration),
			sleepQuality: sleepQuality?.toString() || null,
			bedtime: bedtime,
			sleepTimeRange: sleepTimeRange
		};
	};

	const sleepData = getSleepData();

	if (loading) {
		return (
			<SafeAreaView style={styles.container}>
				<View style={styles.loadingContainer}>
					<Text style={styles.loadingText}>読み込み中...</Text>
				</View>
			</SafeAreaView>
		);
	}

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView 
				style={styles.scrollView}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						colors={["#667EEA"]}
						tintColor="#667EEA"
					/>
				}
			>
				<View style={styles.row}>
					<Text style={styles.text2}>
						{"睡眠記録"}
					</Text>
					<Image
						source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/m5zomqkg_expires_30_days.png"}} 
						resizeMode = {"stretch"}
						style={styles.image}
					/>
				</View>
				
				{/* ダミーデータ使用時の通知 */}
				{isUsingMockData && (
					<View style={styles.mockDataNotice}>
						<Text style={styles.mockDataText}>デモデータを表示中</Text>
					</View>
				)}

				<View style={styles.column}>
					<View style={styles.column2}>
						<View style={styles.row2}>
							<Text style={styles.text3}>
								{"今日の睡眠"}
							</Text>
							<Text style={styles.text4}>
								{getTodayDate()}
							</Text>
						</View>
						<View style={styles.row3}>
							<View style={styles.column3}>
								<LinearGradient 
									start={{x:0, y:0}}
									end={{x:0, y:1}}
									colors={["#667EEA", "#764BA2"]}
									style={styles.view}>
									<TouchableOpacity style={styles.button} onPress={()=>alert('Pressed!')}>
										<Text style={styles.text5}>
											{sleepData.sleepDuration || "---"}
										</Text>
									</TouchableOpacity>
								</LinearGradient>
								<Text style={styles.text4}>
									{"睡眠時間"}
								</Text>
							</View>
							<View style={styles.column3}>
								<LinearGradient 
									start={{x:0, y:0}}
									end={{x:0, y:1}}
									colors={["#10B981", "#34D399"]}
									style={styles.view}>
									<TouchableOpacity style={styles.button2} onPress={()=>alert('Pressed!')}>
										<Text style={styles.text6}>
											{sleepData.sleepQuality || "---"}
										</Text>
									</TouchableOpacity>
								</LinearGradient>
								<Text style={styles.text4}>
									{"睡眠の質"}
								</Text>
							</View>
							<View style={styles.column4}>
								<LinearGradient 
									start={{x:0, y:0}}
									end={{x:0, y:1}}
									colors={["#F59E0B", "#F97316"]}
									style={styles.view}>
									<TouchableOpacity style={styles.button3} onPress={()=>alert('Pressed!')}>
										<Text style={styles.text7}>
											{sleepData.bedtime || "---"}
										</Text>
									</TouchableOpacity>
								</LinearGradient>
								<Text style={styles.text4}>
									{"就寝時刻"}
								</Text>
							</View>
						</View>
					</View>
					<View style={styles.column2}>
						<Text style={styles.text8}>
							{"今週のトレンド"}
						</Text>
						<View style={styles.column5}>
							<View style={styles.row4}>
								<View style={styles.view2}>
									<View style={styles.box}>
									</View>
								</View>
								<View style={styles.view3}>
									<View style={styles.box2}>
									</View>
								</View>
								<View style={styles.view4}>
									<View style={styles.box3}>
									</View>
								</View>
								<View style={styles.view5}>
									<View style={styles.box4}>
									</View>
								</View>
								<View style={styles.view6}>
									<View style={styles.box5}>
									</View>
								</View>
							</View>
							<View style={styles.row5}>
								<Text style={styles.text9}>
									{"月"}
								</Text>
								<Text style={styles.text10}>
									{"火"}
								</Text>
								<Text style={styles.text11}>
									{"水"}
								</Text>
								<Text style={styles.text11}>
									{"木"}
								</Text>
								<Text style={styles.text12}>
									{"金"}
								</Text>
							</View>
						</View>
						<View style={styles.row6}>
							<View style={styles.row7}>
								<View style={styles.box6}>
								</View>
								<Text style={styles.text13}>
									{"目標未達成"}
								</Text>
							</View>
							<View style={styles.row8}>
								<View style={styles.box7}>
								</View>
								<Text style={styles.text14}>
									{"目標達成"}
								</Text>
							</View>
						</View>
					</View>
					<View style={styles.column6}>
						<Text style={styles.text15}>
							{"最近の記録"}
						</Text>
						<View style={styles.column7}>
							{dashboardData?.last_sleep_record ? (
								<View style={styles.row9}>
									<View style={styles.column8}>
										<Text style={styles.text16}>
											{new Date(dashboardData.last_sleep_record.created_at).getDate()}
										</Text>
										<Text style={styles.text14}>
											{['日', '月', '火', '水', '木', '金', '土'][new Date(dashboardData.last_sleep_record.created_at).getDay()]}
										</Text>
									</View>
									<View >
										<Text style={styles.text17}>
											{sleepData.sleepDuration || "---"}
										</Text>
										<Text style={styles.text4}>
											{sleepData.sleepTimeRange || "---"}
										</Text>
									</View>
									<View style={styles.box8}>
									</View>
									<View style={styles.column9}>
										<Text style={styles.text18}>
											{sleepData.sleepQuality || "---"}
										</Text>
										<Image
											source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/4ecmp5a3_expires_30_days.png"}} 
											resizeMode = {"stretch"}
											style={styles.image2}
										/>
									</View>
								</View>
							) : (
								<View style={styles.noDataContainer}>
									<Text style={styles.noDataText}>睡眠記録がありません</Text>
								</View>
							)}
						</View>
					</View>
				</View>
			</ScrollView>
		</SafeAreaView>
	)
}
const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#FFFFFF",
	},
	box: {
		width: 16,
		height: 30,
		backgroundColor: "#667EEA",
		borderRadius: 8,
	},
	box2: {
		width: 16,
		height: 45,
		backgroundColor: "#667EEA",
		borderRadius: 8,
	},
	box3: {
		width: 16,
		height: 38,
		backgroundColor: "#667EEA",
		borderRadius: 8,
	},
	box4: {
		width: 16,
		height: 52,
		backgroundColor: "#10B981",
		borderRadius: 8,
	},
	box5: {
		width: 16,
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
	},
	box6: {
		width: 12,
		height: 12,
		backgroundColor: "#667EEA",
		borderRadius: 6,
		marginRight: 8,
	},
	box7: {
		width: 12,
		height: 12,
		backgroundColor: "#10B981",
		borderRadius: 6,
		marginRight: 8,
	},
	box8: {
		flex: 1,
		alignSelf: "stretch",
	},
	button: {
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 30,
		width: 60,
		height: 60,
		marginHorizontal: 10,
	},
	button2: {
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 30,
		width: 60,
		height: 60,
		marginHorizontal: 10,
	},
	button3: {
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 30,
		width: 60,
		height: 60,
		marginHorizontal: 10,
	},
	column: {
		paddingBottom: 20,
	},
	column2: {
		backgroundColor: "#FFFFFF",
		borderRadius: 16,
		paddingVertical: 20,
		marginBottom: 20,
		marginHorizontal: 20,
		shadowColor: "#00000008",
		shadowOpacity: 0.0,
		shadowOffset: {
		    width: 0,
		    height: 2
		},
		shadowRadius: 8,
		elevation: 8,
	},
	column3: {
		flex: 1,
		alignItems: "center",
		marginRight: 12,
	},
	column4: {
		flex: 1,
		alignItems: "center",
	},
	column5: {
		backgroundColor: "#F8FAFC",
		borderRadius: 8,
		paddingVertical: 18,
		marginBottom: 16,
		marginHorizontal: 20,
	},
	column6: {
		marginHorizontal: 20,
	},
	column7: {
		paddingBottom: 72,
	},
	column8: {
		alignItems: "center",
		marginRight: 19,
	},
	column9: {
		alignItems: "center",
	},
	image: {
		width: 24,
		height: 24,
	},
	image2: {
		width: 16,
		height: 16,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		padding: 20,
		shadowColor: "#00000008",
		shadowOpacity: 0.0,
		shadowOffset: {
		    width: 0,
		    height: 2
		},
		shadowRadius: 8,
		elevation: 8,
	},
	row2: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 16,
		marginHorizontal: 20,
	},
	row3: {
		flexDirection: "row",
		marginHorizontal: 20,
	},
	row4: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 8,
		marginHorizontal: 16,
	},
	row5: {
		flexDirection: "row",
		marginHorizontal: 18,
	},
	row6: {
		flexDirection: "row",
		paddingHorizontal: 65,
		marginHorizontal: 20,
	},
	row7: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		marginRight: 12,
	},
	row8: {
		flexDirection: "row",
		alignItems: "center",
		paddingRight: 2,
	},
	row9: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		paddingVertical: 9,
		paddingHorizontal: 16,
		marginBottom: 8,
		shadowColor: "#00000008",
		shadowOpacity: 0.0,
		shadowOffset: {
		    width: 0,
		    height: 1
		},
		shadowRadius: 4,
		elevation: 4,
	},
	row10: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		paddingVertical: 9,
		paddingHorizontal: 16,
		shadowColor: "#00000008",
		shadowOpacity: 0.0,
		shadowOffset: {
		    width: 0,
		    height: 1
		},
		shadowRadius: 4,
		elevation: 4,
	},
	scrollView: {
		flex: 1,
		backgroundColor: "#F8FAFC",
	},
	text: {
		color: "#1F2937",
		fontSize: 17,
		fontWeight: "bold",
		marginVertical: 11,
	},
	text2: {
		color: "#1F2937",
		fontSize: 20,
		fontWeight: "bold",
		flex: 1,
	},
	text3: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		flex: 1,
	},
	text4: {
		color: "#6B7280",
		fontSize: 14,
	},
	text5: {
		color: "#1F2937",
		fontSize: 12,
		fontWeight: "bold",
	},
	text6: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
	},
	text7: {
		color: "#1F2937",
		fontSize: 10,
		fontWeight: "bold",
	},
	text8: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 16,
		marginLeft: 20,
	},
	text9: {
		color: "#6B7280",
		fontSize: 12,
		textAlign: "center",
		flex: 1,
	},
	text10: {
		color: "#6B7280",
		fontSize: 12,
		marginRight: 51,
	},
	text11: {
		color: "#6B7280",
		fontSize: 12,
		marginRight: 50,
	},
	text12: {
		color: "#10B981",
		fontSize: 12,
		fontWeight: "bold",
	},
	text13: {
		color: "#6B7280",
		fontSize: 12,
		flex: 1,
	},
	text14: {
		color: "#6B7280",
		fontSize: 12,
	},
	text15: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 12,
	},
	text16: {
		color: "#1F2937",
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text17: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text18: {
		color: "#10B981",
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text19: {
		color: "#F59E0B",
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 4,
	},
	view: {
		borderRadius: 40,
		paddingVertical: 10,
		marginBottom: 8,
	},
	view2: {
		alignItems: "center",
		backgroundColor: "#E5E7EB",
		borderRadius: 8,
		paddingBottom: 30,
	},
	view3: {
		alignItems: "center",
		backgroundColor: "#E5E7EB",
		borderRadius: 8,
		paddingBottom: 15,
	},
	view4: {
		alignItems: "center",
		backgroundColor: "#E5E7EB",
		borderRadius: 8,
		paddingBottom: 22,
	},
	view5: {
		alignItems: "center",
		backgroundColor: "#E5E7EB",
		borderRadius: 8,
		paddingBottom: 8,
	},
	view6: {
		alignItems: "center",
		backgroundColor: "#E5E7EB",
		borderRadius: 8,
		paddingBottom: 12,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: '#F8FAFC',
	},
	loadingText: {
		fontSize: 18,
		color: '#6B7280',
	},
	noDataContainer: {
		alignItems: 'center',
		paddingVertical: 20,
	},
	noDataText: {
		color: '#6B7280',
		fontSize: 16,
	},
	errorContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		backgroundColor: '#F8FAFC',
		paddingHorizontal: 20,
	},
	errorText: {
		fontSize: 16,
		color: '#EF4444',
		textAlign: 'center',
		marginBottom: 20,
	},
	retryButton: {
		backgroundColor: '#667EEA',
		paddingHorizontal: 20,
		paddingVertical: 10,
		borderRadius: 8,
	},
	retryButtonText: {
		color: '#FFFFFF',
		fontSize: 16,
		fontWeight: 'bold',
	},
	mockDataNotice: {
		backgroundColor: '#E5E7EB',
		paddingVertical: 10,
		paddingHorizontal: 15,
		borderRadius: 8,
		marginHorizontal: 20,
		marginBottom: 20,
		alignItems: 'center',
	},
	mockDataText: {
		color: '#6B7280',
		fontSize: 14,
		fontWeight: '500',
	},
});