// Built-in wheels. All original content. Players can duplicate any of these and edit them.

export type WheelCategory = 'party' | 'decide' | 'food' | 'spicy' | 'mine';

export interface WheelDef {
  id: string;
  title: string;
  category: WheelCategory;
  options: string[];
  builtIn?: boolean;
}

export const WHEEL_CATEGORIES: { id: WheelCategory; label: string; adult?: boolean }[] = [
  { id: 'mine', label: 'My wheels' },
  { id: 'party', label: 'Party' },
  { id: 'decide', label: 'Decisions' },
  { id: 'food', label: 'Food' },
  { id: 'spicy', label: 'Spicy 18+', adult: true },
];

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 24;

const preset = (id: string, title: string, category: WheelCategory, options: string[]): WheelDef => ({
  id,
  title,
  category,
  options,
  builtIn: true,
});

export const PRESET_WHEELS: WheelDef[] = [
  preset('truth-or-dare', 'Truth or Dare?', 'party', [
    'Truth',
    'Dare',
    'Truth',
    'Dare',
    'You choose',
    'Pass it left',
    'Truth',
    'Dare',
  ]),
  preset('forfeits', 'Party Forfeits', 'party', [
    'Sing a chorus',
    '10 squats',
    'Talk in an accent',
    'Embarrassing story',
    'Swap seats',
    'Compliment everyone',
    'Silent for a round',
    'Dance for 15 sec',
    'Robot voice',
    'Do an impression',
  ]),
  preset('mini-games', 'Mini Game Showdown', 'party', [
    'Rock paper scissors',
    'Thumb war',
    'Staring contest',
    '20 questions',
    'Charades',
    'Word chain',
    'Hum that tune',
    'Name 5 in 10 sec',
  ]),
  preset('hot-seat', 'Hot Seat Topic', 'party', [
    'Childhood',
    'School days',
    'First job',
    'Worst holiday',
    'Biggest fear',
    'Hidden talent',
    'Pet peeves',
    'Dream life',
    'Guilty pleasure',
  ]),
  preset('yes-no', 'Yes or No?', 'decide', ['Yes', 'No', 'Yes', 'No', 'Maybe', 'Ask again']),
  preset('tonight', 'What Should We Do Tonight?', 'decide', [
    'Movie night',
    'Board games',
    'Go for a walk',
    'Cook together',
    'Karaoke',
    'Video games',
    'Early night',
    'Call a friend',
  ]),
  preset('chores', 'Who Does the Chore?', 'decide', [
    'Dishes',
    'Laundry',
    'Take out trash',
    'Vacuum',
    'Groceries',
    'Free pass!',
  ]),
  preset('numbers', 'Pick a Number 1–10', 'decide', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']),
  preset('dinner', "What's for Dinner?", 'food', [
    'Pizza',
    'Burgers',
    'Biryani',
    'Sushi',
    'Tacos',
    'Pasta',
    'Noodles',
    'Dosa',
    'Shawarma',
    'Salad',
    'Home cooked',
    'Surprise me',
  ]),
  preset('dessert', 'Dessert Time', 'food', [
    'Ice cream',
    'Brownies',
    'Gulab jamun',
    'Cheesecake',
    'Waffles',
    'Fruit bowl',
    'Cookies',
    'Kulfi',
  ]),
  preset('drinks', 'What to Drink?', 'food', [
    'Cold coffee',
    'Masala chai',
    'Lemonade',
    'Smoothie',
    'Hot chocolate',
    'Iced tea',
    'Milkshake',
    'Just water',
  ]),
  // Adults only: flirty, never explicit. Shown only after the group confirms everyone is 18+.
  preset('flirty-dares', 'Flirty Dares', 'spicy', [
    'Best pickup line',
    'Wink at someone',
    'Compliment the person opposite',
    'Slow dance (if they agree)',
    'Serenade someone',
    'Hold eye contact 30 sec',
    'Describe your type',
    'Blow a kiss',
    'Rate your flirting 1–10',
    'Your call!',
  ]),
  preset('spicy-truths', 'Spicy Truths', 'spicy', [
    'First kiss story',
    'Worst date ever',
    'Celebrity crush',
    'Biggest dating red flag',
    'Most romantic moment',
    'Boldest move you made',
    'Your love language',
    'Crush in this room?',
    'Longest you’ve left someone on read',
    'Your ideal date',
  ]),
  preset('couples', 'Couples Questions', 'spicy', [
    'When did you first like me?',
    'Favourite memory of us',
    'Dream trip together',
    'My most attractive habit',
    'Our best date',
    'Something you want to try',
    'What makes you feel loved',
    'Your favourite photo of us',
  ]),
];

export function newWheelId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
