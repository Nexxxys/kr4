import React, { useState, useEffect } from 'react';
import './ClickerGame.css';

const ClickerGame = () => {
  // Состояния игры
  const [score, setScore] = useState(0);
  const [clicks, setClicks] = useState(0);
  const [clickValue, setClickValue] = useState(1);
  const [level, setLevel] = useState(1);
  const [nextLevelCost, setNextLevelCost] = useState(10);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameActive, setIsGameActive] = useState(true);
  const [combo, setCombo] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [clickHistory, setClickHistory] = useState([]);

  // Уровни сложности
  const levels = [
    { level: 1, name: "Новичок", clickValue: 1, color: "#4CAF50" },
    { level: 2, name: "Ученик", clickValue: 2, color: "#2196F3" },
    { level: 3, name: "Профи", clickValue: 5, color: "#FF9800" },
    { level: 4, name: "Мастер", clickValue: 10, color: "#F44336" },
    { level: 5, name: "Легенда", clickValue: 20, color: "#9C27B0" }
  ];

  // Таймер игры
  useEffect(() => {
    if (isGameActive && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setIsGameActive(false);
    }
  }, [timeLeft, isGameActive]);

  // Проверка улучшения уровня
  useEffect(() => {
    if (score >= nextLevelCost && level < levels.length) {
      upgradeLevel();
    }
  }, [score, level, nextLevelCost]);

  // Обработка клика
  const handleClick = () => {
    if (!isGameActive) return;

    const currentTime = Date.now();
    const timeDiff = currentTime - lastClickTime;
    
    // Система комбо
    if (timeDiff < 300) { // Клики быстрее 300ms дают комбо
      setCombo(prev => {
        const newCombo = prev + 1;
        const comboBonus = Math.floor(newCombo / 3); // Бонус каждые 3 комбо
        return newCombo;
      });
    } else {
      setCombo(0);
    }

    // Базовые очки + бонус комбо
    const basePoints = clickValue;
    const comboBonus = Math.floor(combo / 3);
    const totalPoints = basePoints + comboBonus;

    setScore(prev => prev + totalPoints);
    setClicks(prev => prev + 1);
    setLastClickTime(currentTime);

    // Добавляем в историю кликов для анимации
    setClickHistory(prev => [
      ...prev.slice(-4), // Храним только последние 5 кликов
      {
        points: totalPoints,
        timestamp: currentTime,
        hasCombo: comboBonus > 0
      }
    ]);
  };

  // Улучшение уровня
  const upgradeLevel = () => {
    if (level < levels.length) {
      const newLevel = level + 1;
      setLevel(newLevel);
      setClickValue(levels[newLevel - 1].clickValue);
      setNextLevelCost(prev => prev * 3);
      
      // Анимация улучшения
      setTimeout(() => {
        setClickHistory([]);
      }, 500);
    }
  };

  // Перезапуск игры
  const restartGame = () => {
    setScore(0);
    setClicks(0);
    setClickValue(1);
    setLevel(1);
    setNextLevelCost(10);
    setTimeLeft(30);
    setIsGameActive(true);
    setCombo(0);
    setLastClickTime(0);
    setClickHistory([]);
  };

  // Рассчет эффективности
  const clicksPerSecond = clicks > 0 ? (clicks / (30 - timeLeft)).toFixed(2) : 0;
  const pointsPerSecond = score > 0 ? (score / (30 - timeLeft)).toFixed(2) : 0;

  // Текущий уровень
  const currentLevelData = levels[level - 1];

  return (
    <div className="clicker-game" style={{ backgroundColor: currentLevelData.color + '15' }}>
      <div className="game-header">
        <h1>⚡ Кликер-Игра</h1>
        <div className="game-stats">
          <div className="stat">
            <span className="stat-label">Время:</span>
            <span className="stat-value">{timeLeft}с</span>
          </div>
          <div className="stat">
            <span className="stat-label">Комбо:</span>
            <span className="stat-value">x{combo}</span>
          </div>
        </div>
      </div>

      <div className="main-game-area">
        <div className="score-display">
          <div className="total-score">{score}</div>
          <div className="score-label">очков</div>
        </div>

        <div className="level-info">
          <div className="level-badge" style={{ backgroundColor: currentLevelData.color }}>
            Уровень {level}
          </div>
          <div className="level-name">{currentLevelData.name}</div>
          <div className="click-value">+{clickValue} за клик</div>
        </div>

        <button 
          className={`click-button ${!isGameActive ? 'disabled' : ''}`}
          onClick={handleClick}
          disabled={!isGameActive}
          style={{ 
            backgroundColor: currentLevelData.color,
            transform: `scale(${1 + combo * 0.02})`
          }}
        >
          <span className="button-text">КЛИКАЙ!</span>
          <span className="combo-text">{combo > 0 ? `COMBO x${combo}` : ''}</span>
        </button>

        {/* Анимация летающих очков */}
        <div className="floating-points">
          {clickHistory.map((click, index) => (
            <div
              key={click.timestamp}
              className={`floating-point ${click.hasCombo ? 'combo' : ''}`}
              style={{
                animationDelay: `${index * 0.1}s`
              }}
            >
              +{click.points}
            </div>
          ))}
        </div>
      </div>

      <div className="game-info">
        <div className="info-grid">
          <div className="info-item">
            <span>Кликов:</span>
            <span>{clicks}</span>
          </div>
          <div className="info-item">
            <span>Кликов/сек:</span>
            <span>{clicksPerSecond}</span>
          </div>
          <div className="info-item">
            <span>Очков/сек:</span>
            <span>{pointsPerSecond}</span>
          </div>
          <div className="info-item">
            <span>След. уровень:</span>
            <span>{nextLevelCost}</span>
          </div>
        </div>

        {level < levels.length && (
          <div className="progress-container">
            <div className="progress-label">
              До уровня {level + 1}: {Math.max(0, nextLevelCost - score)} очков
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ 
                  width: `${Math.min(100, (score / nextLevelCost) * 100)}%`,
                  backgroundColor: currentLevelData.color
                }}
              />
            </div>
          </div>
        )}

        {!isGameActive && (
          <div className="game-over">
            <h2>Игра Окончена!</h2>
            <p>Ваш результат: {score} очков</p>
            <p>Кликов: {clicks}</p>
            <p>Эффективность: {pointsPerSecond} очков/сек</p>
            <button className="restart-button" onClick={restartGame}>
              🔄 Играть снова
            </button>
          </div>
        )}
      </div>

      <div className="levels-preview">
        <h3>Уровни сложности:</h3>
        <div className="levels-list">
          {levels.map(lvl => (
            <div 
              key={lvl.level} 
              className={`level-preview ${level >= lvl.level ? 'unlocked' : 'locked'}`}
              style={{ 
                borderColor: lvl.color,
                backgroundColor: level >= lvl.level ? lvl.color + '20' : '#f0f0f0'
              }}
            >
              <span className="level-preview-name">{lvl.name}</span>
              <span className="level-preview-value">+{lvl.clickValue}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClickerGame;