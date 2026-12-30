import React from 'react';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/HomeScreen';
import MoodScreen from '../screens/MoodScreen';
import JournalScreen from '../screens/JournalScreen';
import ChatScreen from '../screens/ChatScreen';
import TherapistScreen from '../screens/TherapistScreen';
import BreathingScreen from '../screens/BreathingScreen';

import AnimatedTabBar from '../components/AnimatedTabBar';

export type AppTabParamList = {
  Home: undefined;
  Mood: undefined;
  Journal: undefined;
  Breathe: undefined;
  Chat: undefined;
  Therapist: undefined;
};

const Tab =
  createBottomTabNavigator<AppTabParamList>();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={props => (
        <AnimatedTabBar {...props} />
      )}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        lazy: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
      />

      <Tab.Screen
        name="Mood"
        component={MoodScreen}
      />

      <Tab.Screen
        name="Journal"
        component={JournalScreen}
      />

      <Tab.Screen
        name="Breathe"
        component={BreathingScreen}
      />

      <Tab.Screen
        name="Therapist"
        component={TherapistScreen}
      />

      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarButton: () => null,
        }}
      />
    </Tab.Navigator>
  );
}