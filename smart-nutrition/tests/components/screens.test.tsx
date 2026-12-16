import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AppStoreProvider } from '@/hooks/AppStore';
import DashboardScreen from '@/screens/DashboardScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import type { AppState } from '@/storage/schema';
import { seededState } from '../fixtures';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false },
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
  useFocusEffect: jest.fn(),
}));

function renderWith(ui: React.ReactElement, state: AppState) {
  return render(<AppStoreProvider initialState={state}>{ui}</AppStoreProvider>);
}

describe('Dashboard', () => {
  test('Arabic: shows engine results and BMI category computed from the unrounded value', async () => {
    await renderWith(<DashboardScreen />, seededState());
    expect(await screen.findByText('حاسبة الاحتياجات الغذائية')).toBeTruthy();
    expect(screen.getByTestId('bmi-category')).toHaveTextContent('زيادة الوزن');
    expect(screen.getAllByText(/1,798\.8/).length).toBeGreaterThan(0);
    expect(screen.getByText(/النتائج المعروضة تقديرية/)).toBeTruthy();
  });

  test('English + light theme', async () => {
    const s = seededState();
    await renderWith(<DashboardScreen />, { ...s, settings: { ...s.settings, language: 'en', theme: 'light' } });
    expect(await screen.findByText('Nutrition Needs Calculator')).toBeTruthy();
    expect(screen.getByTestId('bmi-category')).toHaveTextContent('Overweight');
  });

  test('pregnancy: adult equations are not applied', async () => {
    const s = seededState();
    await renderWith(<DashboardScreen />, { ...s, profile: { ...s.profile!, sex: 'female', medicalConditions: ['pregnancy'] }, settings: { ...s.settings, language: 'en' } });
    expect(screen.queryByTestId('bmi-category')).toBeNull();
  });
});

describe('Profile form', () => {
  test('rejects age 15 and accepts Arabic digits', async () => {
    const s = seededState();
    await renderWith(<ProfileScreen />, { ...s, settings: { ...s.settings, language: 'en' } });
    const age = await screen.findByTestId('age');
    await fireEvent.changeText(age, '15');
    await fireEvent.press(screen.getByTestId('profile-save'));
    expect(screen.getByText('Supported ages: 19–78 years')).toBeTruthy();
    await fireEvent.changeText(age, '٣٠');
    expect(screen.queryByText('Supported ages: 19–78 years')).toBeNull();
    await fireEvent.changeText(age, '٣٠٫٥');
    expect(screen.getByText('Enter a whole number')).toBeTruthy();
  });
});
