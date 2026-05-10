const app = getApp();
const { getQuestionById, getQuestionsByType } = require('../../utils/parse.js');

Page({
  data: {
    typeLabel: '',
    typeClass: '',
    currentIndex: 0,
    totalCount: 0,
    question: null,
    selectedAnswer: '',
    multiSelected: { A: false, B: false, C: false, D: false, E: false },
    correctOptions: { A: false, B: false, C: false, D: false, E: false },
    judgeAnswer: '',
    submitted: false,
    isCorrect: false,
    isFav: false,
    isFirst: true,
    isLast: false
  },

  onLoad(options) {
    const mode = options.mode || 'sequential';
    const type = options.type || 'all';
    const targetId = parseInt(options.targetId) || 0;

    this.currentMode = mode;

    let questionIds;

    if (mode === 'favorite') {
      questionIds = Object.keys(app.globalData.favorites).map(Number);
    } else if (mode === 'wrong') {
      questionIds = Object.keys(app.globalData.wrongList).map(Number);
    } else {
      const session = app.globalData.currentSession;
      if (session && session.mode === mode && session.type === type && session.questionIds && session.questionIds.length > 0) {
        questionIds = session.questionIds;
      } else {
        questionIds = this.buildQuestionList(type);
      }
    }

    if (questionIds.length === 0) {
      wx.showToast({ title: '暂无题目', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    app.globalData.currentSession = { questionIds, mode, type };

    let startIndex = 0;
    if (targetId) {
      const idx = questionIds.indexOf(targetId);
      if (idx !== -1) startIndex = idx;
    }

    this.questionIds = questionIds;
    this.setData({
      totalCount: questionIds.length,
      currentIndex: startIndex,
      isFirst: startIndex === 0,
      isLast: startIndex === questionIds.length - 1
    });
    this.loadQuestion(startIndex);
  },

  buildQuestionList(type) {
    return getQuestionsByType(type).map(q => q.id);
  },

  loadQuestion(index) {
    const q = getQuestionById(this.questionIds[index]);
    if (!q) return;

    const typeLabels = { single: '单选题', multi: '多选题', judge: '判断题' };
    const typeClasses = { single: 'tag-single', multi: 'tag-multi', judge: 'tag-judge' };

    // Wrong/favorite: always start fresh; sequential: restore from own storage
    const skipRestore = this.currentMode === 'wrong' || this.currentMode === 'favorite';
    const prevAnswer = skipRestore ? null : app.getUserAnswer(q.id, 'sequential');
    let selectedAnswer = '';
    let multiSelected = { A: false, B: false, C: false, D: false, E: false };
    let judgeAnswer = '';
    let submitted = false;
    let isCorrect = false;

    if (prevAnswer) {
      submitted = true;
      isCorrect = prevAnswer.isCorrect;
      if (q.type === 'single') {
        selectedAnswer = prevAnswer.userAnswer;
      } else if (q.type === 'multi') {
        for (const ch of prevAnswer.userAnswer) {
          multiSelected[ch] = true;
        }
      } else {
        judgeAnswer = prevAnswer.userAnswer;
      }
    }

    const correctOptions = { A: false, B: false, C: false, D: false, E: false };
    if (q.type === 'multi') {
      for (const ch of q.answer) {
        correctOptions[ch] = true;
      }
    }

    this.setData({
      question: q,
      typeLabel: typeLabels[q.type] || '',
      typeClass: typeClasses[q.type] || '',
      selectedAnswer,
      multiSelected,
      correctOptions,
      judgeAnswer,
      submitted,
      isCorrect,
      isFav: app.isFavorite(q.id),
      currentIndex: index,
      isFirst: index === 0,
      isLast: index === this.questionIds.length - 1
    });
  },

  onSingleSelect(e) {
    if (this.data.submitted) return;
    this.setData({ selectedAnswer: e.currentTarget.dataset.value });
  },

  onMultiToggle(e) {
    if (this.data.submitted) return;
    const value = e.currentTarget.dataset.value;
    const key = `multiSelected.${value}`;
    this.setData({ [key]: !this.data.multiSelected[value] });
  },

  onJudgeSelect(e) {
    if (this.data.submitted) return;
    this.setData({ judgeAnswer: e.currentTarget.dataset.value });
  },

  onSubmit() {
    const q = this.data.question;
    if (!q) return;

    let userAnswer, isCorrect;

    if (q.type === 'single') {
      if (!this.data.selectedAnswer) {
        wx.showToast({ title: '请先选择答案', icon: 'none' });
        return;
      }
      userAnswer = this.data.selectedAnswer;
      isCorrect = userAnswer === q.answer;
    } else if (q.type === 'multi') {
      const selected = Object.keys(this.data.multiSelected).filter(k => this.data.multiSelected[k]);
      if (selected.length === 0) {
        wx.showToast({ title: '请先选择答案', icon: 'none' });
        return;
      }
      userAnswer = selected.sort().join('');
      isCorrect = userAnswer === q.answer;
    } else {
      if (!this.data.judgeAnswer) {
        wx.showToast({ title: '请先选择答案', icon: 'none' });
        return;
      }
      userAnswer = this.data.judgeAnswer;
      isCorrect = userAnswer === q.answer;
    }

    app.recordAnswer(q.id, userAnswer, isCorrect, this.currentMode);
    this.setData({ submitted: true, isCorrect });

    const title = isCorrect ? '回答正确！' : '回答错误';
    const content = isCorrect ? '继续保持！' : `正确答案：${q.answer}\n\n${q.analysis || '暂无解析'}`;
    wx.showModal({ title, content, showCancel: false, confirmText: '知道了' });
  },

  onPrev() {
    if (this.data.currentIndex <= 0) return;
    this.loadQuestion(this.data.currentIndex - 1);
  },

  onNext() {
    if (this.data.currentIndex >= this.questionIds.length - 1) return;
    this.loadQuestion(this.data.currentIndex + 1);
  },

  onToggleFav() {
    if (!this.data.question) return;
    const isFav = app.toggleFavorite(this.data.question.id);
    this.setData({ isFav });
    wx.showToast({ title: isFav ? '已收藏' : '已取消收藏', icon: isFav ? 'success' : 'none', duration: 800 });
  },

  onRedoCurrent() {
    const q = this.data.question;
    if (!q) return;
    app.clearModeAnswer(q.id, this.currentMode);
    this.loadQuestion(this.data.currentIndex);
    wx.showToast({ title: '本题已重置', icon: 'none' });
  },

  onOverview() {
    wx.navigateTo({ url: '/pages/overview/overview' });
  }
});
