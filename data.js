/**
 * Static data: players, avatars, rewards, class labels
 */
(function (global) {
  const Nexus = (global.Nexus = global.Nexus || {});

  Nexus.RANK_TIERS = {
    newbie: { min: 1500, max: 3000, label: 'Newbie / Starter' },
    closer: { min: 3000, max: 7000, label: 'Closer' },
    senior: { min: 6000, max: 10000, label: 'Senior' },
    team_lead: { min: 8000, max: 14000, label: 'Team Lead' },
    manager: { min: 12000, max: 16000, label: 'Manager' },
    director: { min: 16000, max: 18000, label: 'Director / Top' },
  };

  Nexus.LEVEL_BONUS = 0.075;
  Nexus.MAX_SALARY = 18000;
  Nexus.VIP_SLOT_SALARY = 18000;

  Nexus.formatMoney = function (amount) {
    return '$' + amount.toLocaleString('en-US');
  };

  Nexus.calculateSalary = function (roleTier, level, tierProgress) {
    const tier = Nexus.RANK_TIERS[roleTier] || Nexus.RANK_TIERS.newbie;
    const progress = Math.max(0, Math.min(1, tierProgress ?? 0.65));
    const base = tier.min + (tier.max - tier.min) * progress;
    const levelMult = 1 + Math.max(0, level - 1) * Nexus.LEVEL_BONUS;
    return Math.min(Nexus.MAX_SALARY, Math.round((base * levelMult) / 50) * 50);
  };

  Nexus.players = [
    {
      name: 'KATYA_X',
      role: 'CLOSER LVL.8',
      color: '#ff2d78',
      stats: [
        ['Місяців у команді', '5'],
        ['Дохід / міс', '$6,800'],
        ['Ліди закрито', '84%'],
        ['Позиція', 'CLOSER • LVL.8'],
        ['Наступна ціль', 'TEAM LEAD • до $14K'],
      ],
      quote:
        'Прийшла без досвіду. Через 2 місяці закривала угоди краще за тих, хто рік сидить в офісі.',
    },
    {
      name: 'D3N1S',
      role: 'HUNTER LVL.6',
      color: '#00d4ff',
      stats: [
        ['Місяців у команді', '3'],
        ['Дохід / міс', '$9,500'],
        ['Ліди закрито', '79%'],
        ['Позиція', 'HUNTER • LVL.6'],
        ['Наступна ціль', 'SENIOR • до $10K'],
      ],
      quote: 'Думав що продажі — це нудно. Перший місяць — і я вже не хотів звідси іти.',
    },
    {
      name: 'M4RK',
      role: 'SNIPER LVL.7',
      color: '#00ff88',
      stats: [
        ['Місяців у команді', '6'],
        ['Дохід / міс', '$11,800'],
        ['Ліди закрито', '91%'],
        ['Позиція', 'SNIPER • LVL.7'],
        ['Наступна ціль', 'TOP SALES • до $14K'],
      ],
      quote: 'Система тут реально працює. Скрипти, ментор, ліди — просто роби і заробляй.',
    },
    {
      name: 'ALINA_P',
      role: 'MAGE LVL.5',
      color: '#b400ff',
      stats: [
        ['Місяців у команді', '3'],
        ['Дохід / міс', '$5,500'],
        ['Ліди закрито', '76%'],
        ['Позиція', 'MAGE • LVL.5'],
        ['Наступна ціль', 'CLOSER • до $7K'],
      ],
      quote: 'Студентка 3-го курсу. Тепер заробляю більше ніж мама на основній роботі.',
    },
    {
      name: 'V1KTOR',
      role: 'TANK LVL.9',
      color: '#ff6600',
      stats: [
        ['Місяців у команді', '9'],
        ['Дохід / міс', '$15,200'],
        ['Ліди закрито', '93%'],
        ['Позиція', 'TEAM LEAD • LVL.9'],
        ['Наступна ціль', 'MANAGER • до $16K'],
      ],
      quote: 'Nexus — це не просто робота. Це реальна школа грошей. Я виріс тут з нуля.',
    },
  ];

  Nexus.avatarSVGs = [
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="4" width="12" height="10" fill="#ff2d78"/><rect x="16" y="6" width="2" height="6" fill="#ff6fa0"/><rect x="30" y="6" width="2" height="6" fill="#ff6fa0"/><rect x="20" y="8" width="2" height="2" fill="#0ff"/><rect x="26" y="8" width="2" height="2" fill="#0ff"/><rect x="22" y="11" width="4" height="1" fill="#fff"/><rect x="14" y="14" width="20" height="14" fill="#b400ff"/><rect x="14" y="14" width="20" height="2" fill="#ff2d78"/><rect x="10" y="16" width="4" height="10" fill="#b400ff"/><rect x="34" y="16" width="4" height="10" fill="#b400ff"/><rect x="16" y="28" width="6" height="12" fill="#7700aa"/><rect x="26" y="28" width="6" height="12" fill="#7700aa"/><rect x="14" y="38" width="8" height="4" fill="#ff2d78"/><rect x="26" y="38" width="8" height="4" fill="#ff2d78"/></svg>',
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="3" width="12" height="4" fill="#00d4ff"/><rect x="16" y="7" width="16" height="8" fill="#001a2e"/><rect x="14" y="5" width="2" height="8" fill="#00d4ff"/><rect x="32" y="5" width="2" height="8" fill="#00d4ff"/><rect x="19" y="9" width="3" height="3" fill="#00d4ff"/><rect x="26" y="9" width="3" height="3" fill="#00d4ff"/><rect x="22" y="12" width="4" height="1" fill="#00d4ff"/><rect x="14" y="15" width="20" height="14" fill="#003a5c"/><rect x="10" y="17" width="4" height="8" fill="#003a5c"/><rect x="34" y="17" width="4" height="8" fill="#003a5c"/><rect x="16" y="29" width="6" height="11" fill="#002540"/><rect x="26" y="29" width="6" height="11" fill="#002540"/><rect x="14" y="38" width="8" height="4" fill="#00d4ff"/><rect x="26" y="38" width="8" height="4" fill="#00d4ff"/></svg>',
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="4" width="12" height="10" fill="#0a2a0a"/><rect x="16" y="6" width="16" height="8" fill="#0f3d0f"/><rect x="18" y="4" width="12" height="2" fill="#00ff88"/><rect x="20" y="8" width="2" height="3" fill="#00ff88"/><rect x="26" y="8" width="2" height="3" fill="#00ff88"/><rect x="22" y="12" width="4" height="1" fill="#fff"/><rect x="14" y="14" width="20" height="14" fill="#1a4d1a"/><rect x="14" y="14" width="20" height="1" fill="#00ff88"/><rect x="10" y="16" width="4" height="10" fill="#1a4d1a"/><rect x="34" y="16" width="4" height="10" fill="#1a4d1a"/><rect x="16" y="28" width="6" height="12" fill="#0f3d0f"/><rect x="26" y="28" width="6" height="12" fill="#0f3d0f"/><rect x="14" y="38" width="8" height="4" fill="#00ff88"/><rect x="26" y="38" width="8" height="4" fill="#00ff88"/></svg>',
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="19" y="2" width="10" height="4" fill="#b400ff"/><rect x="17" y="6" width="14" height="2" fill="#d060ff"/><rect x="16" y="8" width="16" height="8" fill="#2a004a"/><rect x="20" y="9" width="2" height="3" fill="#d060ff"/><rect x="26" y="9" width="2" height="3" fill="#d060ff"/><rect x="21" y="13" width="6" height="1" fill="#ff2d78"/><rect x="14" y="16" width="20" height="14" fill="#4a0080"/><rect x="10" y="18" width="4" height="8" fill="#3a0060"/><rect x="34" y="18" width="4" height="8" fill="#3a0060"/><rect x="16" y="30" width="6" height="10" fill="#2a004a"/><rect x="26" y="30" width="6" height="10" fill="#2a004a"/><rect x="14" y="38" width="8" height="4" fill="#b400ff"/><rect x="26" y="38" width="8" height="4" fill="#b400ff"/></svg>',
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="17" y="4" width="14" height="10" fill="#1a0a00"/><rect x="15" y="6" width="18" height="8" fill="#2d1100"/><rect x="17" y="4" width="14" height="2" fill="#ff6600"/><rect x="20" y="8" width="3" height="3" fill="#ff6600"/><rect x="26" y="8" width="3" height="3" fill="#ffaa00"/><rect x="22" y="12" width="4" height="1" fill="#ff6600"/><rect x="12" y="14" width="24" height="16" fill="#3d1a00"/><rect x="12" y="14" width="24" height="2" fill="#ff6600"/><rect x="12" y="28" width="24" height="2" fill="#ff6600"/><rect x="8" y="16" width="4" height="12" fill="#3d1a00"/><rect x="36" y="16" width="4" height="12" fill="#3d1a00"/><rect x="16" y="30" width="7" height="12" fill="#2d1100"/><rect x="25" y="30" width="7" height="12" fill="#2d1100"/><rect x="14" y="40" width="9" height="4" fill="#ff6600"/><rect x="25" y="40" width="9" height="4" fill="#ff6600"/></svg>',
  ];

  Nexus.classAvatars = {
    student:
      '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="4" width="12" height="10" fill="#003a5c"/><rect x="16" y="6" width="16" height="8" fill="#00568a"/><rect x="18" y="4" width="12" height="2" fill="#00d4ff"/><rect x="20" y="9" width="2" height="2" fill="#00d4ff"/><rect x="26" y="9" width="2" height="2" fill="#00d4ff"/><rect x="22" y="12" width="4" height="1" fill="#fff"/><rect x="14" y="14" width="20" height="13" fill="#001a2e"/><rect x="10" y="16" width="4" height="9" fill="#001a2e"/><rect x="34" y="16" width="4" height="9" fill="#001a2e"/><rect x="16" y="27" width="6" height="11" fill="#001020"/><rect x="26" y="27" width="6" height="11" fill="#001020"/><rect x="14" y="36" width="8" height="4" fill="#00d4ff"/><rect x="26" y="36" width="8" height="4" fill="#00d4ff"/></svg>',
    exp:
      '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="4" width="12" height="10" fill="#1a0030"/><rect x="16" y="6" width="16" height="8" fill="#2a0050"/><rect x="18" y="4" width="12" height="2" fill="#b400ff"/><rect x="14" y="14" width="20" height="13" fill="#4a0080"/><rect x="16" y="27" width="6" height="11" fill="#2a0050"/><rect x="26" y="27" width="6" height="11" fill="#2a0050"/><rect x="14" y="36" width="8" height="4" fill="#b400ff"/><rect x="26" y="36" width="8" height="4" fill="#b400ff"/></svg>',
    earn:
      '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="image-rendering:pixelated;width:100%;height:100%"><rect x="18" y="4" width="12" height="10" fill="#2a0a00"/><rect x="12" y="14" width="24" height="13" fill="#3d1500"/><rect x="16" y="27" width="7" height="11" fill="#2a0a00"/><rect x="25" y="27" width="7" height="11" fill="#2a0a00"/><rect x="14" y="36" width="9" height="4" fill="#ff6600"/><rect x="25" y="36" width="9" height="4" fill="#ff6600"/></svg>',
  };

  Nexus.classLabels = { student: 'СТУДЕНТ', exp: 'ДОСВІД', earn: 'АМБІЦІЯ' };
})(typeof window !== 'undefined' ? window : global);
