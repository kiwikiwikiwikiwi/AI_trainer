const { parse } = require('./utils/parse.js');

App({
  globalData: {
    allQuestions: null,
    favorites: {},
    wrongList: {},
    userAnswers: {},     // 顺序练习
    favAnswers: {},      // 收藏夹练习
    wrongAnswers: {},    // 错题本练习
    dailyStats: {},
    currentSession: null
  },

  onLaunch() {
    this.globalData.allQuestions = parse();

    const loadJSON = (key, target) => {
      try {
        const raw = wx.getStorageSync(key);
        if (raw) this.globalData[target] = JSON.parse(raw);
      } catch (e) { /* ignore */ }
    };

    loadJSON('favorites', 'favorites');
    loadJSON('wrongList', 'wrongList');
    loadJSON('userAnswers', 'userAnswers');
    loadJSON('favAnswers', 'favAnswers');
    loadJSON('wrongAnswers', 'wrongAnswers');
    loadJSON('dailyStats', 'dailyStats');
  },

  getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  getExamCountdown() {
    const exam = new Date('2026-05-30T00:00:00');
    const now = new Date();
    const diff = exam - now;
    if (diff <= 0) return { days: 0, hours: 0, totalHours: 0 };
    const totalHours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return { days, hours, totalHours };
  },

  getTodayStats() {
    const key = this.getTodayKey();
    return this.globalData.dailyStats[key] || { done: 0, correct: 0 };
  },

  getTotalStats() {
    return this.countAnswers(this.globalData.userAnswers);
  },

  countAnswers(answers) {
    let done = 0, correct = 0;
    for (const k in answers) {
      done++;
      if (answers[k].isCorrect) correct++;
    }
    return { done, correct };
  },

  /** Return the answers object for a given mode */
  getModeAnswers(mode) {
    if (mode === 'favorite') return this.globalData.favAnswers;
    if (mode === 'wrong') return this.globalData.wrongAnswers;
    return this.globalData.userAnswers;
  },

  saveModeAnswers(mode) {
    const map = { favorite: 'favAnswers', wrong: 'wrongAnswers', sequential: 'userAnswers' };
    const key = map[mode] || 'userAnswers';
    wx.setStorageSync(key, JSON.stringify(this.globalData[key]));
  },

  saveFavorites() {
    wx.setStorageSync('favorites', JSON.stringify(this.globalData.favorites));
  },

  saveWrongList() {
    wx.setStorageSync('wrongList', JSON.stringify(this.globalData.wrongList));
  },

  saveDailyStats() {
    wx.setStorageSync('dailyStats', JSON.stringify(this.globalData.dailyStats));
  },

  toggleFavorite(questionId) {
    const fav = this.globalData.favorites;
    if (fav[questionId]) { delete fav[questionId]; }
    else { fav[questionId] = true; }
    this.saveFavorites();
    return !!fav[questionId];
  },

  isFavorite(questionId) {
    return !!this.globalData.favorites[questionId];
  },

  addWrong(questionId) {
    this.globalData.wrongList[questionId] = true;
    this.saveWrongList();
  },

  removeWrong(questionId) {
    delete this.globalData.wrongList[questionId];
    this.saveWrongList();
  },

  isWrong(questionId) {
    return !!this.globalData.wrongList[questionId];
  },

  recordAnswer(questionId, userAnswer, isCorrect, mode) {
    mode = mode || 'sequential';
    const answers = this.getModeAnswers(mode);
    answers[questionId] = { userAnswer, isCorrect };
    this.saveModeAnswers(mode);

    // Wrong list only from sequential mode
    if (mode === 'sequential' && !isCorrect) {
      this.addWrong(questionId);
    }

    // Daily stats count all modes
    const key = this.getTodayKey();
    if (!this.globalData.dailyStats[key]) {
      this.globalData.dailyStats[key] = { done: 0, correct: 0 };
    }
    this.globalData.dailyStats[key].done++;
    if (isCorrect) this.globalData.dailyStats[key].correct++;
    this.saveDailyStats();
  },

  getUserAnswer(questionId, mode) {
    return this.getModeAnswers(mode || 'sequential')[questionId] || null;
  },

  clearModeAnswer(questionId, mode) {
    delete this.getModeAnswers(mode || 'sequential')[questionId];
    this.saveModeAnswers(mode || 'sequential');
  }
});
