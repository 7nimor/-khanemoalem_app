import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DetailScreen } from '../screens/DetailScreen';
import { HousesScreen } from '../screens/HousesScreen';
import { ProvincesScreen } from '../screens/ProvincesScreen';
import { colors } from '../theme/colors';
import { fontFamily } from '../theme/typography';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.primaryDark },
          headerTintColor: colors.textOnPrimary,
          headerTitleStyle: {
            fontFamily: fontFamily.bold,
            fontSize: 18,
            color: colors.textOnPrimary,
          },
          headerTitleAlign: 'center',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_left',
        }}
      >
        <Stack.Screen
          name="Provinces"
          component={ProvincesScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Houses"
          component={HousesScreen}
          options={({ route }) => ({ title: route.params.province })}
        />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={{ title: 'جزئیات' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
