const todayISO = () => new Date().toISOString().slice(0, 10);

const offsetISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const SEED_FOLDERS = [
  { id: 'f-study', name: 'Học tập', color: '#2563EB' },
  { id: 'f-work', name: 'Dự án', color: '#7C3AED' },
  { id: 'f-life', name: 'Cá nhân', color: '#16A34A' },
];

export const SEED_TODOS = [
  {
    id: 't-1',
    title: 'Nộp phiếu đăng ký đề tài React Native',
    note: 'Điền link GitHub repo và kiểm tra lại tên thư mục.',
    folderId: 'f-study',
    priority: 'high',
    dueDate: todayISO(),
    reminderEnabled: false,
    notificationId: null,
    completed: false,
    subtasks: [
      { id: 's-1', title: 'Kiểm tra .gitignore bỏ node_modules', done: true },
      { id: 's-2', title: 'Gửi link repo cho giảng viên', done: false },
    ],
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 't-2',
    title: 'Ôn lại luồng useState & FlatList để vấn đáp',
    note: 'Chuẩn bị ví dụ truyền props từ màn hình danh sách xuống item.',
    folderId: 'f-study',
    priority: 'medium',
    dueDate: offsetISO(-1),
    reminderEnabled: false,
    notificationId: null,
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 't-3',
    title: 'Dựng cấu trúc thư mục src/',
    note: 'Tạo theme, data, storage, services, navigation, components, screens.',
    folderId: 'f-work',
    priority: 'low',
    dueDate: offsetISO(-2),
    reminderEnabled: false,
    notificationId: null,
    completed: true,
    subtasks: [],
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 't-4',
    title: 'Chạy thử Expo Go trên điện thoại',
    note: 'Kiểm tra SafeAreaView và bàn phím không che nút lưu.',
    folderId: 'f-life',
    priority: 'medium',
    dueDate: offsetISO(2),
    reminderEnabled: false,
    notificationId: null,
    completed: false,
    subtasks: [],
    createdAt: Date.now() - 86400000,
  },
];

export const SEED_STATS = {
  streakCount: 3,
  lastActiveDate: todayISO(),
};
