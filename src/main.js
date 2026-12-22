import './styles/main.css';
import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig.js';
import { BootScene } from './scenes/BootScene.js';
import { SplashScene } from './scenes/SplashScene.js';
import { HomeScene } from './scenes/HomeScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameplayScene } from './scenes/GameplayScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';
import { DailyChallengeScene } from './scenes/DailyChallengeScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { ProgressScene } from './scenes/ProgressScene.js';
import { RewardsScene } from './scenes/RewardsScene.js';

const config = createGameConfig([
  BootScene,
  SplashScene,
  HomeScene,
  LevelSelectScene,
  GameplayScene,
  LevelCompleteScene,
  DailyChallengeScene,
  SettingsScene,
  ProgressScene,
  RewardsScene,
]);

new Phaser.Game(config);
