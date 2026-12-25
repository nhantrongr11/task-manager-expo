import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

import TasksScreen from '../screens/TasksScreen';
import FoldersScreen from '../screens/FoldersScreen';
import StatsScreen from '../screens/StatsScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs({ appState, actions }) {
  const overdueOrTodayCount = appState.todos.filter((t) => !t.completed).length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: COLORS.surface },
        headerShadowVisible: false,
        headerTitleStyle: { color: COLORS.text, fontWeight: '700', fontSize: 18 },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'checkbox-outline';
          if (route.name === 'Tasks') {
            iconName = focused ? 'checkbox' : 'checkbox-outline';
          } else if (route.name === 'Folders') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'Stats') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Tasks"
        options={{
          title: 'Công việc',
          tabBarBadge: overdueOrTodayCount > 0 ? overdueOrTodayCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.primary,
            color: '#FFFFFF',
            fontSize: 11,
          },
        }}
      >
        {(props) => <TasksScreen {...props} appState={appState} actions={actions} />}
      </Tab.Screen>

      <Tab.Screen name="Folders" options={{ title: 'Thư mục' }}>
        {(props) => <FoldersScreen {...props} appState={appState} actions={actions} />}
      </Tab.Screen>

      <Tab.Screen name="Stats" options={{ title: 'Thống kê' }}>
        {(props) => <StatsScreen {...props} appState={appState} actions={actions} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function AppNavigator({ appState, actions }) {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerTintColor: COLORS.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
          {(props) => <MainTabs {...props} appState={appState} actions={actions} />}
        </Stack.Screen>

        <Stack.Screen
          name="TaskDetail"
          options={{ title: 'Chi tiết công việc' }}
        >
          {(props) => <TaskDetailScreen {...props} appState={appState} actions={actions} />}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
