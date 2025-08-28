import React, { useEffect, useState } from "react";
import { Image, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LinearGradient from 'react-native-linear-gradient';
import { getTodos } from '../../lib/api';
export default (props) => {
	const [todos, setTodos] = useState([]);
	const [completed, setCompleted] = useState({});
	const [refreshing, setRefreshing] = useState(false);
	const [isUsingMock, setIsUsingMock] = useState(false);

	useEffect(() => { load(); }, []);

	const load = async () => {
		try {
			const res = await getTodos();
			setTodos(res);
			setIsUsingMock(Array.isArray(res) && res.length && res[0].id?.startsWith('todo-'));
		} catch {
			// getTodos already falls back to mock
		}
	};

	const onRefresh = async () => {
		setRefreshing(true);
		await load();
		setRefreshing(false);
	};

	const toggleComplete = (id) => {
		setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const completedCount = Object.values(completed).filter(Boolean).length;

	return (
		<SafeAreaView style={styles.container}>
			<ScrollView style={styles.scrollView} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667EEA"]} tintColor="#667EEA"/>}>
				<View style={styles.row}>
					<View >
						<Text style={styles.text2}>
							{"おやすみ準備"}
						</Text>
						<Text style={styles.text3}>
							{`睡眠まで ${Math.max(0, todos.length * 10)}分`}
						</Text>
					</View>
					<TouchableOpacity style={styles.button} onPress={()=>{}}>
						<Text style={styles.text4}>
							{"22:15"}
						</Text>
					</TouchableOpacity>
				</View>
				{isUsingMock && (
					<View style={{ marginHorizontal: 20, backgroundColor: '#E5E7EB', borderRadius: 8, padding: 10, marginBottom: 12 }}>
						<Text style={{ color: '#6B7280', fontSize: 14 }}>デモデータを表示中</Text>
					</View>
				)}
				<View style={styles.column}>
					<View style={styles.column2}>
						<View style={styles.row2}>
							<Text style={styles.text5}>
								{"今日の準備"}
							</Text>
							<Text style={styles.text6}>
								{`${completedCount}/${todos.length} 完了`}
							</Text>
						</View>
						<View style={styles.view}>
							<View style={styles.box}>
							</View>
						</View>
					</View>
					<View style={styles.column3}>
						<Text style={styles.text7}>
							{"やることリスト"}
						</Text>
						<View style={styles.column4}>
							{todos.map((t) => (
								<View key={t.id} style={styles.row3}>
									<Image
										source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/t83tyup0_expires_30_days.png"}} 
										resizeMode = {"stretch"}
										style={styles.image}
									/>
									<View style={styles.column5}>
										<Text style={styles.text8}>
											{t.title}
										</Text>
										<Text style={styles.text9}>
											{t.description || ''}
										</Text>
									</View>
									<TouchableOpacity style={styles.buttonRow} onPress={()=>toggleComplete(t.id)}>
										<Image
											source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/djlgvh7t_expires_30_days.png"}} 
											resizeMode = {"stretch"}
											style={styles.image2}
										/>
										<Text style={styles.text4}>
											{completed[t.id] ? "完了" : "未完"}
										</Text>
									</TouchableOpacity>
								</View>
							))}
						</View>
					</View>
					<TouchableOpacity onPress={()=>{}}>
						<LinearGradient 
							start={{x:0, y:0}}
							end={{x:0, y:1}}
							colors={["#667EEA", "#764BA2"]}
							style={styles.buttonRow2}>
							<Image
								source = {{uri: "https://storage.googleapis.com/tagjs-prod.appspot.com/v1/xbTTrUerOd/n2qi09ur_expires_30_days.png"}} 
								resizeMode = {"stretch"}
								style={styles.image3}
							/>
							<Text style={styles.text11}>
								{"おやすみモードに入る"}
							</Text>
						</LinearGradient>
					</TouchableOpacity>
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
		width: 187,
		height: 8,
		backgroundColor: "#10B981",
		borderRadius: 4,
	},
	button: {
		backgroundColor: "#667EEA",
		borderRadius: 30,
		paddingVertical: 22,
		paddingHorizontal: 14,
	},
	buttonRow: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#667EEA",
		borderRadius: 16,
		paddingVertical: 8,
		paddingHorizontal: 20,
	},
	buttonRow2: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		borderRadius: 16,
		paddingVertical: 16,
		marginHorizontal: 20,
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
		marginBottom: 20,
		marginHorizontal: 20,
	},
	column4: {
		paddingBottom: 88,
	},
	column5: {
		flex: 1,
		marginRight: 12,
	},
	image: {
		borderRadius: 12,
		width: 48,
		height: 48,
		marginRight: 16,
	},
	image2: {
		borderRadius: 16,
		width: 16,
		height: 16,
	},
	image3: {
		borderRadius: 16,
		width: 24,
		height: 24,
		marginRight: 12,
	},
	row: {
		flexDirection: "row",
		justifyContent: "space-between",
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
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 16,
		marginHorizontal: 20,
	},
	row3: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		padding: 16,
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
		backgroundColor: "#F8FAFC",
		borderColor: "#E5E7EB",
		borderRadius: 12,
		borderWidth: 2,
		padding: 16,
		marginBottom: 8,
	},
	row5: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#F8FAFC",
		borderColor: "#E5E7EB",
		borderRadius: 12,
		borderWidth: 2,
		padding: 16,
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
		color: "#667EEA",
		fontSize: 14,
		fontWeight: "bold",
	},
	text4: {
		color: "#FFFFFF",
		fontSize: 12,
		fontWeight: "bold",
	},
	text5: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginRight: 4,
		flex: 1,
	},
	text6: {
		color: "#10B981",
		fontSize: 14,
		fontWeight: "bold",
		textAlign: "right",
		flex: 1,
	},
	text7: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 12,
	},
	text8: {
		color: "#1F2937",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text9: {
		color: "#6B7280",
		fontSize: 14,
	},
	text10: {
		color: "#374151",
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	text11: {
		color: "#FFFFFF",
		fontSize: 16,
		fontWeight: "bold",
	},
	view: {
		backgroundColor: "#F3F4F6",
		borderRadius: 4,
		marginHorizontal: 20,
	},
});