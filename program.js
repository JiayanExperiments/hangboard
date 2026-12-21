// The training plan and every word the app shows about it.
window.PROGRAM = {
  id: 'light-3-7', board: 'estroso-wood', grip: 'open-hand',
  hold: 3, rest: 7, holds: 5, sets: 5, setRest: 60, ready: 10,
  perWeek: 2,      // sessions in a Monday to Sunday week
  restDays: 2      // full days off between sessions
};
window.FEEL = {
  easy:  { label: 'Too easy',       hint: 'Barely felt it',                          title: 'Good to hear', next: 'It’s meant to feel easy at first. Keep it the same.' },
  right: { label: 'Just right',     hint: 'Light and steady',                        title: 'Spot on',      next: 'Do the same next time.' },
  hard:  { label: 'Too hard',       hint: 'Shaking, slipping or holding my breath',  title: 'Ease off a bit', next: 'Next time, put more weight on your feet.' },
  hurt:  { label: 'Something hurt', hint: 'Finger, elbow or anywhere else',          title: '', next: '' }
};
