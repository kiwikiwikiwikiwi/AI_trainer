const app = getApp();

function getTypeCounts() {
  const all = app.globalData.allQuestions;
  if (!all) return { single: 0, multi: 0, judge: 0, total: 0 };
  return {
    single: all.singleQuestions.length,
    multi: all.multiQuestions.length,
    judge: all.judgeQuestions.length,
    total: all.singleQuestions.length + all.multiQuestions.length + all.judgeQuestions.length
  };
}

Page({
  data: {
    counts: { single: 0, multi: 0, judge: 0, total: 0 },
    countdown: { days: 0, hours: 0 },
    today: { done: 0, correct: 0 },
    total: { done: 0, correct: 0 },
    totalPercent: 0,
    todayCorrectRate: 0,
    todayCorrectRateColor: '#FF4D4F'
  },

  onShow() {
    this.setData({ counts: getTypeCounts() });
    this.refreshStats();
  },

  refreshStats() {
    const cd = app.getExamCountdown();
    const today = app.getTodayStats();
    const total = app.getTotalStats();
    const totalPercent = this.data.counts.total > 0
      ? Math.round((total.done / this.data.counts.total) * 100)
      : 0;
    let todayCorrectRate = 0;
    let todayCorrectRateColor = '#FF4D4F';
    if (today.done > 0) {
      todayCorrectRate = Math.round((today.correct / today.done) * 100);
      todayCorrectRateColor = todayCorrectRate >= 60 ? '#52C41A' : '#FF4D4F';
    }
    this.setData({ countdown: cd, today, total, totalPercent, todayCorrectRate, todayCorrectRateColor });
  },

  /** 顺序练习 */
  onSequential() {
    const that = this;
    wx.showActionSheet({
      itemList: ['全部题目', '仅单选题', '仅多选题', '仅判断题'],
      success(res) {
        const typeMap = { 0: 'all', 1: 'single', 2: 'multi', 3: 'judge' };
        that.startPractice('sequential', typeMap[res.tapIndex]);
      }
    });
  },

  /** 进入收藏夹 */
  onFavorite() {
    wx.navigateTo({ url: '/pages/favorite/favorite' });
  },

  /** 进入错题本 */
  onWrong() {
    wx.navigateTo({ url: '/pages/wrong/wrong' });
  },

  /** 题目全览 */
  onOverview() {
    if (!app.globalData.currentSession) {
      const all = app.globalData.allQuestions;
      const ids = [
        ...all.singleQuestions,
        ...all.multiQuestions,
        ...all.judgeQuestions
      ].map(q => q.id);
      app.globalData.currentSession = { questionIds: ids, mode: 'all' };
    }
    wx.navigateTo({ url: '/pages/overview/overview' });
  },

  /** 通用：启动练习 */
  startPractice(mode, type) {
    app.globalData.currentSession = { mode, type };
    wx.navigateTo({
      url: `/pages/practice/practice?mode=${mode}&type=${type}`
    });
  }
});
