import React, { useEffect, useState } from "react";
import { Image, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatSleepDuration, getDashboard } from '../../lib/api';

export default (props) => {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [isUsingMock, setIsUsingMock] = useState(false);

	useEffect(() => { load(); }, []);

	const load = async () => {
		setLoading(true);
		try {
			const res = await getDashboard();
			setData(res);
			setIsUsingMock(res?.team_summary?.id === 'mock-team-1');
		} finally {
			setLoading(false);
		}
	};

	const onRefresh = async () => {
		setRefreshing(true);
		try {
			const res = await getDashboard();
			setData(res);
			setIsUsingMock(res?.team_summary?.id === 'mock-team-1');
		} finally {
			setRefreshing(false);
		}
	};

	const team = data?.team_summary;
	const members = team?.members ?? [];

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667EEA"]} tintColor="#667EEA"/>}>
				<View style={styles.row}>
					<View style={styles.column}>
						<Text style={styles.text2}>
							{team ? `チーム: ${team.name}` : "チーム情報"}
						</Text>
						<Text style={styles.text3}>
							{team ? `メンバー ${members.length}人` : "メンバー 0人"}
						</Text>
					</View>
					<Image
						source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/xghpg2s8_expires_30_days.png"}} 
						resizeMode = {"stretch"}
						style={styles.image}
					/>
				</View>
				{isUsingMock && (
					<View style={{ marginHorizontal: 20, backgroundColor: '#E5E7EB', borderRadius: 8, padding: 10, marginBottom: 12 }}>
						<Text style={{ color: '#6B7280', fontSize: 14 }}>デモデータを表示中</Text>
					</View>
				)}
				<View style={styles.column2}>
					<View style={styles.column3}>
						<Text style={styles.text4}>
							{"今週のチーム平均"}
						</Text>
						<View style={styles.row2}>
							<View style={styles.column4}>
								<Text style={styles.text5}>
									{"平均睡眠時間"}
								</Text>
								<Text style={styles.text6}>
									{members.length ? formatSleepDuration(Math.round(members.reduce((a, m)=>a+(m.sleep_duration_minutes ?? 0),0)/members.length)) : "--"}
								</Text>
								<View style={styles.column5}>
									<Image
										source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/zenrx85u_expires_30_days.png"}} 
										resizeMode = {"stretch"}
										style={styles.image2}
									/>
									<Text style={styles.text7}>
										{""}
									</Text>
								</View>
							</View>
							<View style={styles.column6}>
								<Text style={styles.text5}>
									{"全社ランキング"}
								</Text>
								<Text style={styles.text8}>
									{"#-"}
								</Text>
								<Text style={styles.text9}>
									{"/ --チーム"}
								</Text>
							</View>
						</View>
					</View>
					<View style={styles.column7}>
						<Text style={styles.text10}>
							{"メンバー一覧"}
						</Text>
						<View style={styles.column8}>
							{members.map((m, idx) => (
								<View key={(m.user_id ? `${m.user_id}-` : 'member-') + idx} style={styles.row3}>
									<TouchableOpacity style={[styles.button, idx%4===1?styles.button2: idx%4===2?styles.button3: idx%4===3?styles.button4:null]} onPress={()=>{}}>
										<Text style={styles.text11}>
											{m.name?.charAt(0) || '?'}
										</Text>
									</TouchableOpacity>
									<View >
										<Text style={styles.text12}>
											{m.name}
										</Text>
										<Text style={styles.text3}>
											{`昨夜: ${formatSleepDuration(m.sleep_duration_minutes) || '--'}`}
										</Text>
									</View>
									<View style={styles.box}>
									</View>
									<View style={styles.column5}>
										<Text style={styles.text13}>
											{""}
										</Text>
										<Image
											source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/9nb9aaj8_expires_30_days.png"}} 
											resizeMode = {"stretch"}
											style={styles.image3}
										/>
									</View>
								</View>
							))}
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
		flex: 1,
		alignSelf: "stretch",
	},
	button: {
		backgroundColor: "#667EEA",
		borderRadius: 20,
		paddingVertical: 10,
		paddingHorizontal: 12,
		marginRight: 16,
	},
	button2: {
		backgroundColor: "#F59E0B",
		borderRadius: 20,
		paddingVertical: 10,
		paddingHorizontal: 12,
		marginRight: 16,
	},
	button3: {
		backgroundColor: "#10B981",
		borderRadius: 20,
		paddingVertical: 10,
		paddingHorizontal: 12,
		marginRight: 16,
	},
	button4: {
		backgroundColor: "#8B5CF6",
		borderRadius: 20,
		paddingVertical: 10,
		paddingHorizontal: 12,
		marginRight: 16,
	},
	column: {
		flex: 1,
		marginRight: 12,
	},
	column2: {
		paddingBottom: 20,
	},
	column3: {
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
	column4: {
		flex: 1,
		alignItems: "center",
		paddingHorizontal: 28,
		marginRight: 12,
	},
	column5: {
		alignItems: "center",
	},
	column6: {
		flex: 1,
		alignItems: "center",
		paddingHorizontal: 29,
	},
	column7: {
		marginHorizontal: 20,
	},
	column8: {
		paddingBottom: 126,
	},
	image: {
		width: 24,
		height: 24,
	},
	image2: {
		width: 16,
		height: 16,
		marginBottom: 2,
	},
	image3: {
		width: 20,
		height: 20,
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
		marginHorizontal: 20,
	},
	row3: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		paddingVertical: 14,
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
	row4: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		paddingVertical: 14,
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
		marginBottom: 4,
	},
	text3: {
		color: "#6B7280",
		fontSize: 14,
	},
	text4: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 16,
		marginLeft: 20,
	},
	text5: {
		color: "#6B7280",
		fontSize: 12,
		marginBottom: 8,
	},
	text6: {
		color: "#1F2937",
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 8,
	},
	text7: {
		color: "#10B981",
		fontSize: 12,
		fontWeight: "bold",
	},
	text8: {
		color: "#F59E0B",
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 8,
	},
	text9: {
		color: "#6B7280",
		fontSize: 12,
	},
	text10: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 12,
	},
	text11: {
		color: "#FFFFFF",
		fontSize: 16,
		fontWeight: "bold",
	},
	text12: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text13: {
		color: "#10B981",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text14: {
		color: "#6B7280",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text15: {
		color: "#EF4444",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
});