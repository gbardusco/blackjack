export interface Achievement {
  id: string;
  titleKey: 'ach_first_win_title' | 'ach_all_in_win_title' | 'ach_pure_blackjack_title' | 'ach_five_card_title' | 'ach_high_roller_title' | 'ach_phoenix_title';
  descKey: 'ach_first_win_desc' | 'ach_all_in_win_desc' | 'ach_pure_blackjack_desc' | 'ach_five_card_desc' | 'ach_high_roller_desc' | 'ach_phoenix_desc';
  badge: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_win', titleKey: 'ach_first_win_title', descKey: 'ach_first_win_desc', badge: '🏆' },
  { id: 'all_in_win', titleKey: 'ach_all_in_win_title', descKey: 'ach_all_in_win_desc', badge: '🔥' },
  { id: 'pure_blackjack', titleKey: 'ach_pure_blackjack_title', descKey: 'ach_pure_blackjack_desc', badge: '🃏' },
  { id: 'five_card', titleKey: 'ach_five_card_title', descKey: 'ach_five_card_desc', badge: '🛡️' },
  { id: 'high_roller', titleKey: 'ach_high_roller_title', descKey: 'ach_high_roller_desc', badge: '💰' },
  { id: 'phoenix', titleKey: 'ach_phoenix_title', descKey: 'ach_phoenix_desc', badge: '🌟' }
];

export default ACHIEVEMENTS;
