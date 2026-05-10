const app = getApp();
const { parse } = require('../../utils/parse.js');

Page({
  data: {
    questionIds: [],
    questionStatus: [],
    correctRate: 0,
    doneCount: 0,
    correctCount: 0
  },

  onShow() {
    this.loadStatus();
  },

  loadStatus() {
    const { singleQuestions, multiQuestions, judgeQuestions } = parse();
    const questionIds = [
      ...singleQuestions,
      ...multiQuestions,
      ...judgeQuestions
    ].map(q => q.id);

    const statusList = questionIds.map(id => {
      const ans = app.getUserAnswer(id);
      const isFav = app.isFavorite(id);
      let state = 'undone';
      if (ans) {
        state = ans.isCorrect ? 'correct' : 'wrong';
      }
      return { id, state, isFav };
    });

    const doneCount = statusList.filter(s => s.state !== 'undone').length;
    const correctCount = statusList.filter(s => s.state === 'correct').length;
    const rate = doneCount > 0 ? Math.round((correctCount / doneCount) * 100) : 0;

    this.setData({
      questionIds,
      questionStatus: statusList,
      correctRate: rate,
      doneCount,
      correctCount
    });
  },

  /** Tap a grid cell: start sequential practice at that question */
  onTapCell(e) {
    const idx = e.currentTarget.dataset.index;
    const id = this.data.questionIds[idx];
    app.globalData.currentSession = {
      questionIds: this.data.questionIds,
      mode: 'sequential',
      type: 'all'
    };
    wx.navigateTo({
      url: `/pages/practice/practice?mode=sequential&type=all&targetId=${id}`
    });
  }
});
