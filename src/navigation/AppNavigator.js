import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import WorkoutScreen from '../screens/WorkoutScreen';
import DietScreen from '../screens/DietScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ChallengesScreen from '../screens/ChallengesScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_CONFIG = {
  Home:       { active: 'home',       inactive: 'home-outline' },
  Workout:    { active: 'barbell',    inactive: 'barbell-outline' },
  Diet:       { active: 'nutrition',  inactive: 'nutrition-outline' },
  Progress:   { active: 'stats-chart',inactive: 'stats-chart-outline' },
  Challenges: { active: 'trophy',     inactive: 'trophy-outline' },
  Profile:    { active: 'person',     inactive: 'person-outline' },
};

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#5B4FE9',
          tabBarInactiveTintColor: '#8B8FA8',
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopWidth: 0,
            elevation: 20,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 16,
            height: 64,
            paddingBottom: 10,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
          tabBarIcon: ({ focused, color }) => {
            const cfg = TAB_CONFIG[route.name];
            return <Ionicons name={focused ? cfg.active : cfg.inactive} size={22} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Workout" component={WorkoutScreen} />
        <Tab.Screen name="Diet" component={DietScreen} />
        <Tab.Screen name="Progress" component={ProgressScreen} />
        <Tab.Screen name="Challenges" component={ChallengesScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
