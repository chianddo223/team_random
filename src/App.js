import React, { useState } from 'react';
import './App.css';

function App() {
  const [nameList, setNameList] = useState([]);
  const [inputName, setInputName] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rouletteRotation, setRouletteRotation] = useState(0);

  // 이름 추가
  const addName = () => {
    if (inputName.trim() !== '' && !nameList.includes(inputName.trim())) {
      setNameList([...nameList, inputName.trim()]);
      setInputName('');
    }
  };

  // Enter 키로 이름 추가
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addName();
    }
  };

  // 이름 삭제
  const removeName = (index) => {
    const newList = nameList.filter((_, i) => i !== index);
    setNameList(newList);
    if (selectedIndex === index) {
      setSelectedIndex(null);
    } else if (selectedIndex > index) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  // 사람 선택 (클릭)
  const selectPerson = (index) => {
    setSelectedIndex(index);
    setResult(null);
  };

  // 확률 기반 랜덤 선택
  const selectRandom = () => {
    if (nameList.length === 0) return;
    if (selectedIndex === null) {
      alert('한 명을 선택해주세요!');
      return;
    }

    setIsSpinning(true);
    setResult(null);

    // 선택된 사람: 70%, 나머지: 30%를 나눠가짐
    const selectedName = nameList[selectedIndex];
    const otherNames = nameList.filter((_, i) => i !== selectedIndex);
    const otherProbability = otherNames.length > 0 ? 30 / otherNames.length : 0;

    // 확률 배열 생성
    const probabilities = nameList.map((name, index) => {
      if (index === selectedIndex) {
        return 70; // 선택된 사람 70%
      }
      return otherProbability; // 나머지 각각 30% / (n-1)
    });

    // 랜덤 선택
    const random = Math.random() * 100;
    let cumulative = 0;
    let winnerIndex = 0;

    for (let i = 0; i < probabilities.length; i++) {
      cumulative += probabilities[i];
      if (random <= cumulative) {
        winnerIndex = i;
        break;
      }
    }

    // 룰렛 애니메이션 (3초)
    const spinDuration = 3000;
    const startTime = Date.now();
    const baseRotation = rouletteRotation;
    const targetRotation = baseRotation + 1440 + (360 - ((winnerIndex * 360) / nameList.length));

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      
      // easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentRotation = baseRotation + (targetRotation - baseRotation) * easeOut;
      
      setRouletteRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        setResult(nameList[winnerIndex]);
      }
    };

    requestAnimationFrame(animate);
  };

  // 리셋
  const reset = () => {
    setSelectedIndex(null);
    setResult(null);
    setRouletteRotation(0);
    setIsSpinning(false);
  };

  return (
    <div className="App">
      <div className="container">
        <h1>🎯 지원근 교수님 팀 사랑의 룰렛</h1>
        
        {/* 이름 입력 섹션 */}
        <div className="input-section">
          <input
            type="text"
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="이름을 입력하세요"
            className="name-input"
          />
          <button onClick={addName} className="add-btn">
            추가
          </button>
        </div>

        {/* 이름 리스트 */}
        {nameList.length > 0 && (
          <div className="name-list-section">
            <h2>참가자 리스트</h2>
            {selectedIndex !== null ? (
              <div className="selected-message">
                <p className="selected-text">사람이 선택되었습니다!</p>
              </div>
            ) : (
              <>
                <p className="instruction">한 명을 클릭하여 선택하세요 (70% 확률)</p>
                <div className="name-list">
                  {nameList.map((name, index) => (
                    <div
                      key={index}
                      className="name-item"
                      onClick={() => selectPerson(index)}
                    >
                      <span>{name}</span>
                      <button
                        className="remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeName(index);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* 룰렛 섹션 */}
        {nameList.length > 0 && selectedIndex !== null && (
          <div className="roulette-section">
            <div className="roulette-container">
              <div className="roulette-wrapper">
                <div
                  className="roulette-wheel"
                  style={{
                    transform: `rotate(${rouletteRotation}deg)`,
                  }}
                >
                  {nameList.map((name, index) => {
                    const sliceAngle = 360 / nameList.length;
                    const startAngle = (360 / nameList.length) * index - 90;
                    const isSelected = index === selectedIndex;
                    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181', '#aa96da', '#fcbad3', '#a8e6cf'];
                    const color = isSelected ? '#ffc107' : colors[index % colors.length];
                    
                    // 삼각형 클립 경로 계산
                    const angleRad = (sliceAngle * Math.PI) / 180;
                    const x1 = 50 + 50 * Math.cos(angleRad);
                    const y1 = 50 - 50 * Math.sin(angleRad);
                    
                    return (
                      <div
                        key={index}
                        className={`roulette-slice ${isSelected ? 'highlighted' : ''}`}
                        style={{
                          transform: `rotate(${startAngle}deg)`,
                          background: color,
                          clipPath: `polygon(50% 50%, 50% 0%, ${x1}% ${y1}%)`,
                        }}
                      >
                        <span
                          className="slice-name"
                          style={{
                            transform: `rotate(${sliceAngle / 2}deg) translateY(-140px)`,
                            color: isSelected ? '#000' : '#fff',
                          }}
                        >
                          {name}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="roulette-center"></div>
              </div>
              <div className="roulette-pointer"></div>
            </div>

            <div className="button-group">
              <button
                onClick={selectRandom}
                disabled={isSpinning || selectedIndex === null}
                className="spin-btn"
              >
                {isSpinning ? '룰렛 돌리는 중...' : '룰렛 돌리기'}
              </button>
              <button onClick={reset} className="reset-btn" disabled={isSpinning}>
                리셋
              </button>
            </div>

            {result && (
              <div className="result-section">
                <h2 className="result-title">🎉 당첨자!</h2>
                <div className="result-name">{result}</div>
              </div>
            )}
          </div>
        )}

        {/* 확률 정보 */}
        {nameList.length > 0 && selectedIndex !== null && (
          <div className="probability-info">
            <h3>확률 정보</h3>
            <div className="probability-list">
              <div className="probability-item highlighted">
                <span>선택된 사람</span>
                <span className="prob-value">70%</span>
              </div>
              {nameList
                .filter((_, i) => i !== selectedIndex)
                .map((_, index) => {
                  const prob = nameList.length > 1 ? (30 / (nameList.length - 1)).toFixed(1) : 0;
                  return (
                    <div key={index} className="probability-item">
                      <span>나머지 사람</span>
                      <span className="prob-value">{prob}%</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
