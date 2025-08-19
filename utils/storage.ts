import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameStats, GameSettings } from '../types/game';

const KEYS = {
  GAME_STATS: 'zetamac_game_stats',
  SETTINGS: 'zetamac_settings',
  HIGH_SCORE: 'zetamac_high_score',
};

export async function saveGameStats(stats: GameStats): Promise<void> {
  try {
    const existingStats = await getGameStats();
    const updatedStats = [stats, ...existingStats].slice(0, 50); // Keep only last 50 games
    await AsyncStorage.setItem(KEYS.GAME_STATS, JSON.stringify(updatedStats));
    
    // Update high score if this is a new record
    const currentHighScore = await getHighScore();
    if (stats.score > currentHighScore) {
      await AsyncStorage.setItem(KEYS.HIGH_SCORE, stats.score.toString());
    }
  } catch (error) {
    console.error('Error saving game stats:', error);
  }
}

export async function getGameStats(): Promise<GameStats[]> {
  try {
    const statsJson = await AsyncStorage.getItem(KEYS.GAME_STATS);
    return statsJson ? JSON.parse(statsJson) : [];
  } catch (error) {
    console.error('Error loading game stats:', error);
    return [];
  }
}

export async function getHighScore(): Promise<number> {
  try {
    const highScore = await AsyncStorage.getItem(KEYS.HIGH_SCORE);
    return highScore ? parseInt(highScore, 10) : 0;
  } catch (error) {
    console.error('Error loading high score:', error);
    return 0;
  }
}

export async function saveSettings(settings: GameSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export async function getSettings(): Promise<GameSettings | null> {
  try {
    const settingsJson = await AsyncStorage.getItem(KEYS.SETTINGS);
    return settingsJson ? JSON.parse(settingsJson) : null;
  } catch (error) {
    console.error('Error loading settings:', error);
    return null;
  }
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([KEYS.GAME_STATS, KEYS.SETTINGS, KEYS.HIGH_SCORE]);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}

export async function getGameStatistics(): Promise<{
  totalGames: number;
  averageScore: number;
  averageAccuracy: number;
  bestScore: number;
  totalCorrectAnswers: number;
  totalQuestions: number;
}> {
  try {
    const stats = await getGameStats();
    const highScore = await getHighScore();
    
    if (stats.length === 0) {
      return {
        totalGames: 0,
        averageScore: 0,
        averageAccuracy: 0,
        bestScore: 0,
        totalCorrectAnswers: 0,
        totalQuestions: 0,
      };
    }
    
    const totalScore = stats.reduce((sum, game) => sum + game.score, 0);
    const totalCorrectAnswers = stats.reduce((sum, game) => sum + game.correctAnswers, 0);
    const totalQuestions = stats.reduce((sum, game) => sum + game.totalAnswers, 0);
    const totalAccuracy = stats.reduce((sum, game) => sum + game.accuracy, 0);
    
    return {
      totalGames: stats.length,
      averageScore: Math.round(totalScore / stats.length),
      averageAccuracy: Math.round(totalAccuracy / stats.length),
      bestScore: highScore,
      totalCorrectAnswers,
      totalQuestions,
    };
  } catch (error) {
    console.error('Error calculating statistics:', error);
    return {
      totalGames: 0,
      averageScore: 0,
      averageAccuracy: 0,
      bestScore: 0,
      totalCorrectAnswers: 0,
      totalQuestions: 0,
    };
  }
}