// 博客文章直接维护在这里，新文章排在前面。
// image 对应 art/ 下的同名 JPG（不含扩展名）。body 里字符串是普通段落，{log: '…'} 是终端样式的文字块。
const posts = [
  {
    slug: 'watch-bootloader-unlock',
    category: '搞机日志',
    title: '成功给华强北手表解了 BL 锁',
    date: '2027-01-01',
    image: 'blog-watch-unlock',
    imageAlt: '绿色背光键盘前的华强北手表，屏幕显示 MIMU UI 开机画面',
    caption: '解锁后的 MIMU UI 开机画面 · 2027 年 1 月 1 日',
    summary: '记录一下：成功给华强北手表解了 BL 锁。',
    body: [
      '重启后手表亮起 MIMU UI 的开机画面，屏幕顶部显示：',
      { log: 'LOCK FLAG IS : UNLOCK!!!' },
      '看到这行字，就知道这次解锁成功了。',
    ],
  },
];
