import AsyncStorage from '@react-native-async-storage/async-storage';

/** Var träningsmålen sparas i telefonen, per konto. Se src/lib/goals.tsx. */
export const KEY_GOALS = 'traningsapp/goals/v1/';
export const KEY_GOALS_PENDING = 'traningsapp/goals-pending/v1/';

/** Anropas när ett nytt konto skapats, innan det loggas in, så att frågorna om mål visas först. */
export async function markGoalsPending(userId: string): Promise<void> {
  await AsyncStorage.setItem(KEY_GOALS_PENDING + userId, '1');
}
