import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, TextInput, Pressable, Alert, StatusBar } from 'react-native';
import * as Haptics from 'expo-haptics';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Problem, GameState, GameSettings, GameStats } from '@/types/game';
import { generateProblem, formatProblem, checkAnswer, calculateScore, DEFAULT_SETTINGS } from '@/utils/gameLogic';
import { saveGameStats, getSettings, saveSettings, getHighScore } from '@/utils/storage';

export default function GameScreen() {
  const [gameState, setGameState] = useState<GameState>({
    isPlaying: false,
    isPaused: false,
    currentProblem: null,
    problems: [],
    score: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    timeRemaining: DEFAULT_SETTINGS.duration,
    gameStartTime: 0,
  });
  
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [userInput, setUserInput] = useState('');
  const [highScore, setHighScore] = useState(0);
  const inputRef = useRef<TextInput>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startGame = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newProblem = generateProblem(settings);
    setGameState({
      isPlaying: true,
      isPaused: false,
      currentProblem: newProblem,
      problems: [],
      score: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      timeRemaining: settings.duration,
      gameStartTime: Date.now(),
    });
    setUserInput('');
    inputRef.current?.focus();
    startTimer();
  };

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    timerRef.current = setInterval(() => {
      setGameState(prev => {
        if (prev.timeRemaining <= 1) {
          endGame();
          return prev;
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);
  };

  const endGame = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    setGameState(prev => {
      const stats = calculateScore(prev.problems);
      
      // Save game stats
      const gameStats: GameStats = {
        id: Date.now().toString(),
        date: Date.now(),
        duration: settings.duration,
        score: stats.score,
        correctAnswers: stats.correctAnswers,
        totalAnswers: stats.totalAnswers,
        accuracy: stats.accuracy,
        averageTime: stats.averageTime,
        settings,
      };
      
      saveGameStats(gameStats).then(() => {
        // Update high score display
        getHighScore().then(setHighScore);
      });
      
      const isNewHighScore = stats.score > highScore;
      
      // Special haptic feedback for new high score
      if (isNewHighScore) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      
      const message = isNewHighScore 
        ? `🎉 NEW HIGH SCORE! 🎉\nScore: ${stats.score}\nCorrect: ${stats.correctAnswers}/${stats.totalAnswers}\nAccuracy: ${stats.accuracy.toFixed(1)}%`
        : `Score: ${stats.score}\nCorrect: ${stats.correctAnswers}/${stats.totalAnswers}\nAccuracy: ${stats.accuracy.toFixed(1)}%`;
      
      Alert.alert(
        'Game Over!',
        message,
        [{ text: 'Play Again', onPress: startGame }]
      );
      return { ...prev, isPlaying: false };
    });
  };

  const submitAnswer = () => {
    if (!gameState.currentProblem || !gameState.isPlaying) return;
    
    const answer = parseInt(userInput, 10);
    if (isNaN(answer)) return;

    const currentProblem = { ...gameState.currentProblem, userAnswer: answer, timeAnswered: Date.now() };
    const isCorrect = checkAnswer(currentProblem, answer);
    
    // Haptic feedback based on correctness
    if (isCorrect) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    
    setGameState(prev => {
      const newProblems = [...prev.problems, currentProblem];
      const stats = calculateScore(newProblems);
      const newProblem = generateProblem(settings);
      
      return {
        ...prev,
        currentProblem: newProblem,
        problems: newProblems,
        score: stats.score,
        correctAnswers: stats.correctAnswers,
        totalAnswers: stats.totalAnswers,
      };
    });
    
    setUserInput('');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    // Load settings and high score on app start
    const loadData = async () => {
      const savedSettings = await getSettings();
      if (savedSettings) {
        setSettings(savedSettings);
      }
      const savedHighScore = await getHighScore();
      setHighScore(savedHighScore);
    };
    
    loadData();
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ThemedView style={styles.header}>
        <ThemedText type="title">Zetamac Clone</ThemedText>
      </ThemedView>

      {!gameState.isPlaying ? (
        <ThemedView style={styles.menuContainer}>
          <ThemedText type="subtitle" style={styles.subtitle}>
            Speed Arithmetic Challenge
          </ThemedText>
          {highScore > 0 && (
            <ThemedText style={styles.highScore}>
              High Score: {highScore}
            </ThemedText>
          )}
          <ThemedText style={styles.description}>
            Solve as many math problems as you can in {formatTime(settings.duration)}!
          </ThemedText>
          <Pressable style={styles.startButton} onPress={startGame}>
            <ThemedText style={styles.startButtonText}>Start Game</ThemedText>
          </Pressable>
        </ThemedView>
      ) : (
        <ThemedView style={styles.gameContainer}>
          <ThemedView style={styles.statsRow}>
            <ThemedText style={styles.stat}>Time: {formatTime(gameState.timeRemaining)}</ThemedText>
            <ThemedText style={styles.stat}>Score: {gameState.score}</ThemedText>
            <ThemedText style={styles.stat}>
              {gameState.correctAnswers}/{gameState.totalAnswers}
            </ThemedText>
          </ThemedView>

          {gameState.currentProblem && (
            <ThemedView style={styles.problemContainer}>
              <ThemedText style={styles.problem}>
                {formatProblem(gameState.currentProblem)} = ?
              </ThemedText>
              
              <TextInput
                ref={inputRef}
                style={styles.input}
                value={userInput}
                onChangeText={setUserInput}
                onSubmitEditing={submitAnswer}
                keyboardType="numeric"
                placeholder="Your answer"
                placeholderTextColor="#999"
                returnKeyType="done"
                autoFocus
              />
              
              <Pressable style={styles.submitButton} onPress={submitAnswer}>
                <ThemedText style={styles.submitButtonText}>Submit</ThemedText>
              </Pressable>
            </ThemedView>
          )}
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  menuContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  subtitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  highScore: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#007AFF',
  },
  description: {
    textAlign: 'center',
    marginBottom: 40,
    fontSize: 16,
    lineHeight: 24,
  },
  startButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  gameContainer: {
    flex: 1,
    padding: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  stat: {
    fontSize: 16,
    fontWeight: '600',
  },
  problemContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  problem: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 40,
    textAlign: 'center',
  },
  input: {
    borderWidth: 2,
    borderColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    textAlign: 'center',
    minWidth: 200,
    marginBottom: 30,
    backgroundColor: 'white',
    color: 'black',
  },
  submitButton: {
    backgroundColor: '#34C759',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
