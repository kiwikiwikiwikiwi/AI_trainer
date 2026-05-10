const app = getApp();
const { getQuestionById } = require('../../utils/parse.js');

Page({
  data: {
    favList: [],
    groupedList: []
  },

  onShow() {
    this.loadFavorites();
  },

  loadFavorites() {
    const favIds = Object.keys(app.globalData.favorites).map(Number);
    const questions = favIds.map(id => getQuestionById(id)).filter(Boolean);

    // Group by type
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

    this.setData({ favList: questions, groupedList });

    if (questions.length === 0) {
      this.setData({ isEmpty: true });
    }
  },

  /** Practice a single question */
  onTapQuestion(e) {
    const id = e.currentTarget.dataset.id;
    // Set up a session with all favorite question IDs
    const ids = this.data.favList.map(q => q.id);
    app.globalData.currentSession = { questionIds: ids, mode: 'favorite', type: 'all' };
    wx.navigateTo({
      url: `/pages/practice/practice?mode=favorite&type=all&targetId=${id}`
    });
  },

  /** Remove from favorites */
  onRemove(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '取消收藏',
      content: '确定要取消收藏这道题吗？',
      success: (res) => {
        if (res.confirm) {
          app.toggleFavorite(id);
          this.loadFavorites();
          wx.showToast({ title: '已取消收藏', icon: 'none' });
        }
      }
    });
  },

  /** Practice all favorites */
  onPracticeAll() {
    if (this.data.favList.length === 0) return;
    const ids = this.data.favList.map(q => q.id);
    app.globalData.currentSession = { questionIds: ids, mode: 'favorite', type: 'all' };
    wx.navigateTo({ url: '/pages/practice/practice?mode=favorite&type=all' });
  },

});
