// 睡眠記録画面用のダミーデータ
export const mockDashboardData = {
    last_sleep_record: {
        id: "mock-sleep-record-1",
        start_intent_at: "2024-12-15T23:00:00Z",
        phone_locked_at: "2024-12-15T23:15:00Z",
        phone_unlocked_at: "2024-12-16T07:30:00Z",
        end_intent_at: "2024-12-16T07:00:00Z",
        healthkit_data: {
            in_bed_start: "2024-12-15T23:15:00Z",
            in_bed_end: "2024-12-16T07:15:00Z",
            deep_sleep_minutes: 120, // 2時間
            rem_sleep_minutes: 90,   // 1時間30分
        },
        created_at: "2024-12-15T23:00:00Z",
        updated_at: "2024-12-16T07:15:00Z",
    },
    avatar: {
        condition: "genki",
        affinity_score: 85,
    },
    team_summary: {
        id: "mock-team-1",
        name: "睡眠改善チーム",
        members: [
            {
                user_id: "user-1",
                name: "田中太郎",
                sleep_duration_minutes: 480, // 8時間
                cycle_deviation_percent: 5.2,
                sleep_status: "awake",
                affinity_contribution: 10,
            },
            {
                user_id: "user-2",
                name: "佐藤花子",
                sleep_duration_minutes: 420, // 7時間
                cycle_deviation_percent: 8.1,
                sleep_status: "sleeping",
                affinity_contribution: 8,
            },
            {
                user_id: "user-2",
                name: "竹尾健",
                sleep_duration_minutes: 420, // 7時間
                cycle_deviation_percent: 8.1,
                sleep_status: "sleeping",
                affinity_contribution: 8,
            },
        ],
    },
};

// 過去の睡眠記録（最近の記録セクション用）
export const mockRecentSleepRecords = [
    {
        id: "mock-sleep-record-2",
        created_at: "2024-12-14T23:00:00Z",
        healthkit_data: {
            in_bed_start: "2024-12-14T23:00:00Z",
            in_bed_end: "2024-12-15T07:15:00Z",
            deep_sleep_minutes: 135,
            rem_sleep_minutes: 95,
        },
    },
    {
        id: "mock-sleep-record-3",
        created_at: "2024-12-13T23:30:00Z",
        healthkit_data: {
            in_bed_start: "2024-12-13T23:45:00Z",
            in_bed_end: "2024-12-14T06:30:00Z",
            deep_sleep_minutes: 90,
            rem_sleep_minutes: 60,
        },
    },
];

// 週間トレンド用のダミーデータ
export const mockWeeklyTrend = [
    { day: "月", sleepDuration: 450, achieved: false }, // 7時間30分
    { day: "火", sleepDuration: 480, achieved: true },  // 8時間
    { day: "水", sleepDuration: 420, achieved: false }, // 7時間
    { day: "木", sleepDuration: 510, achieved: true },  // 8時間30分
    { day: "金", sleepDuration: 480, achieved: true },  // 8時間
];

// TODOマスター一覧のダミーデータ
export const mockTodos = [
    {
        id: 'todo-1',
        title: '歯磨き',
        description: '口の中をきれいにして、良い睡眠を',
        estimated_time_minutes: 5,
        sort_order: 1,
        created_at: '2024-12-01T00:00:00Z'
    },
    {
        id: 'todo-2',
        title: 'ストレッチ',
        description: '体をほぐして、リラックス',
        estimated_time_minutes: 10,
        sort_order: 2,
        created_at: '2024-12-01T00:00:00Z'
    },
    {
        id: 'todo-3',
        title: '読書',
        description: '心を落ち着けて、眠りにつく準備',
        estimated_time_minutes: 15,
        sort_order: 3,
        created_at: '2024-12-01T00:00:00Z'
    },
    {
        id: 'todo-4',
        title: '水分補給',
        description: '適度な水分で、快適な眠りを',
        estimated_time_minutes: 3,
        sort_order: 4,
        created_at: '2024-12-01T00:00:00Z'
    }
];
