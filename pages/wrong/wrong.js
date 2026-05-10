const app = getApp();
const { getQuestionById } = require('../../utils/parse.js');

Page({
  data: {
    wrongList: [],
    groupedList: []
  },

  onShow() {
    this.loadWrong();
  },

  loadWrong() {
    const wrongIds = Object.keys(app.globalData.wrongList).map(Number);
    const questions = wrongIds.map(id => getQuestionById(id)).filter(Boolean);

    const groups = [
      { label: '单选题', type: 'single', questions: [] },
      { label: '多选题', type: 'multi', questions: [] },
      { label: '判断题', type: 'judge', questions: [] }
    ];

    for (const q of questions) {
      const g = groups.find(g => g.type === q.type);
      if (g) g.questions.push(q);
    }

    const groupedList = groups.filter(g => g.questions.length > 0);

    this.setData({ wrongList: questions, groupedList });

    if (questions.length === 0) {
      this.setData({ isEmpty: true });
    }
  },

  /** Practice a single question */
  onTapQuestion(e) {
    const id = e.currentTarget.dataset.id;
    const ids = this.data.wrongList.map(q => q.id);
    app.globalData.currentSession = { questionIds: ids, mode: 'wrong', type: 'all' };
    wx.navigateTo({
      url: `/pages/practice/practice?mode=wrong&type=all&targetId=${id}`
    });
  },

  /** Remove from wrong list (after mastering) */
  onRemove(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '移出错题本',
      content: '确定要移出这道题吗？（表示已掌握）',
      success: (res) => {
        if (res.confirm) {
          app.removeWrong(id);
          this.loadWrong();
          wx.showToast({ title: '已移出错题本', icon: 'none' });
        }
      }
    });
  },

  /** Practice all wrong questions */
  onPracticeAll() {
    if (this.data.wrongList.length === 0) return;
    const ids = this.data.wrongList.map(q => q.id);
    app.globalData.currentSession = { questionIds: ids, mode: 'wrong', type: 'all' };
    wx.navigateTo({ url: '/pages/practice/practice?mode=wrong&type=all' });
  },

});
