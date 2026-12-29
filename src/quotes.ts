import type { Mood, Sage } from './portraits';

export type Theme = 'control' | 'time' | 'character' | 'adversity' | 'kinship' | 'nature' | 'judgment' | 'action';

export interface Quote {
  sage: Sage;
  source: string;
  theme: Theme;
  text: string;
}

export const NAMES: Record<Sage, string> = {
  marcus: 'Marcus Aurelius',
  epictetus: 'Epictetus',
  seneca: 'Seneca',
  zeno: 'Zeno of Citium',
  cleanthes: 'Cleanthes',
};

/** The theme sets the portrait's expression and the day's exercise. */
export const THEMES: Record<Theme, { mood: Mood; practice: string }> = {
  control: { mood: 'calm', practice: 'Name one worry from today. Which part of it is up to you? Work on that part and let the rest go.' },
  time: { mood: 'grave', practice: 'If today were the whole of your life, what would you stop doing? Stop doing it for one hour.' },
  character: { mood: 'resolve', practice: 'Pick one virtue: wisdom, justice, courage or temperance. Give it one visible act before evening.' },
  adversity: { mood: 'stern', practice: 'Take the thing in your way. Ask which strength it calls for, and use that strength on it today.' },
  kinship: { mood: 'warm', practice: 'Someone will annoy you today. Before you answer, find one thing the two of you have in common.' },
  nature: { mood: 'wonder', practice: 'Look at the sky for one slow minute. See your day from up there, then come back to it.' },
  judgment: { mood: 'calm', practice: 'When something stings, say: this is an impression. Describe only what happened, with no adjectives.' },
  action: { mood: 'resolve', practice: 'Choose the task you keep putting off. Give it ten honest minutes now, before anything else.' },
};

/**
 * Public-domain English translations, checked against the printed wording on 2026-12-28:
 * George Long (Marcus Aurelius, Epictetus), R. M. Gummere (Seneca, Letters),
 * Aubrey Stewart (Seneca, Of Providence and On the Shortness of Life),
 * R. D. Hicks (Diogenes Laertius). Some are excerpts from a longer sentence.
 * Basore's 1932 Loeb translation is not used: it is not yet public domain in the United States.
 */
export const QUOTES: Quote[] = [
  { sage: 'marcus', source: 'Meditations 5.16', theme: 'judgment', text: 'Such as are thy habitual thoughts, such also will be the character of thy mind; for the soul is dyed by the thoughts.' },
  { sage: 'epictetus', source: 'Enchiridion 5', theme: 'judgment', text: 'Men are disturbed not by the things which happen, but by the opinions about the things.' },
  { sage: 'seneca', source: 'Letters 13.4', theme: 'adversity', text: 'There are more things, Lucilius, likely to frighten us than there are to crush us; we suffer more often in imagination than in reality.' },
  { sage: 'marcus', source: 'Meditations 5.20', theme: 'adversity', text: 'That which is a hindrance is made a furtherance to an act; and that which is an obstacle on the road helps us on this road.' },
  { sage: 'zeno', source: 'Diogenes Laertius 7.26', theme: 'action', text: 'Well-being is attained by little and little, and nevertheless it is no little thing itself.' },
  { sage: 'epictetus', source: 'Enchiridion 8', theme: 'control', text: 'Seek not that the things which happen should happen as you wish; but wish the things which happen to be as they are, and you will have a tranquil flow of life.' },
  { sage: 'seneca', source: 'Letters 1.3', theme: 'time', text: 'Nothing, Lucilius, is ours, except time.' },
  { sage: 'marcus', source: 'Meditations 10.16', theme: 'character', text: 'No longer talk at all about the kind of man that a good man ought to be, but be such.' },
  { sage: 'cleanthes', source: 'Hymn, in Enchiridion 53', theme: 'nature', text: 'Lead me, O Zeus, and thou O Destiny, the way that I am bid by you to go: to follow I am ready.' },
  { sage: 'marcus', source: 'Meditations 4.3', theme: 'judgment', text: 'The universe is transformation: life is opinion.' },
  { sage: 'epictetus', source: 'Enchiridion 1', theme: 'control', text: 'Of things some are in our power, and others are not.' },
  { sage: 'seneca', source: 'Letters 2.6', theme: 'character', text: 'It is not the man who has too little, but the man who craves more, that is poor.' },
  { sage: 'marcus', source: 'Meditations 6.6', theme: 'kinship', text: 'The best way of avenging thyself is not to become like the wrong doer.' },
  { sage: 'epictetus', source: 'Enchiridion 33', theme: 'character', text: 'Let silence be the general rule, or let only what is necessary be said, and in few words.' },
  { sage: 'marcus', source: 'Meditations 4.17', theme: 'time', text: 'Do not act as if thou wert going to live ten thousand years. Death hangs over thee. While thou livest, while it is in thy power, be good.' },
  { sage: 'zeno', source: 'Diogenes Laertius 7.23', theme: 'kinship', text: 'The reason why we have two ears and only one mouth is that we may listen the more and talk the less.' },
  { sage: 'seneca', source: 'On Providence 5.10', theme: 'adversity', text: 'Fire tries gold, misfortune tries brave men.' },
  { sage: 'marcus', source: 'Meditations 6.21', theme: 'judgment', text: 'If any man is able to convince me and show me that I do not think or act right, I will gladly change; for I seek the truth by which no man was ever injured.' },
  { sage: 'epictetus', source: 'Enchiridion 20', theme: 'judgment', text: 'It is not he who reviles you or strikes you, who insults you, but it is your opinion about these things as being insulting.' },
  { sage: 'marcus', source: 'Meditations 7.59', theme: 'character', text: 'Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.' },
  { sage: 'seneca', source: 'Letters 1.2', theme: 'time', text: 'While we are postponing, life speeds by.' },
  { sage: 'epictetus', source: 'Enchiridion 17', theme: 'action', text: 'Remember that thou art an actor in a play, of such a kind as the teacher (author) may choose.' },
  { sage: 'marcus', source: 'Meditations 6.54', theme: 'kinship', text: 'That which is not good for the swarm, neither is it good for the bee.' },
  { sage: 'cleanthes', source: 'In Seneca, Letters 107.11', theme: 'nature', text: 'Aye, the willing soul Fate leads, but the unwilling drags along.' },
  { sage: 'marcus', source: 'Meditations 7.8', theme: 'time', text: 'Let not future things disturb thee, for thou wilt come to them, if it shall be necessary, having with thee the same reason which now thou usest for present things.' },
  { sage: 'seneca', source: 'Letters 6.7', theme: 'kinship', text: 'What progress, you ask, have I made? I have begun to be a friend to myself.' },
  { sage: 'epictetus', source: 'Enchiridion 43', theme: 'kinship', text: 'Everything has two handles, the one by which it may be borne, the other by which it may not.' },
  { sage: 'marcus', source: 'Meditations 8.49', theme: 'judgment', text: 'Say nothing more to thyself than what the first appearances report.' },
  { sage: 'marcus', source: 'Meditations 9.5', theme: 'action', text: 'He often acts unjustly who does not do a certain thing; not only he who does a certain thing.' },
  { sage: 'seneca', source: 'On the Shortness of Life 1', theme: 'time', text: 'We do not have a very short time assigned to us, but we lose a great deal of it.' },
  { sage: 'epictetus', source: 'Enchiridion 46', theme: 'action', text: 'On no occasion call yourself a philosopher, and do not speak much among the uninstructed about theorems (philosophical rules, precepts); but do that which follows from them.' },
  { sage: 'marcus', source: 'Meditations 12.17', theme: 'action', text: 'If it is not right, do not do it: if it is not true, do not say it.' },
  { sage: 'marcus', source: 'Meditations 10.31', theme: 'nature', text: 'For thus continuously thou wilt look at human things as smoke and nothing at all.' },
  { sage: 'zeno', source: 'Diogenes Laertius 7.26', theme: 'judgment', text: 'Better to trip with the feet than with the tongue.' },
  { sage: 'epictetus', source: 'Enchiridion 9', theme: 'adversity', text: 'Disease is an impediment to the body, but not to the will, unless the will itself chooses.' },
  { sage: 'seneca', source: 'Letters 96.5', theme: 'adversity', text: 'Life, Lucilius, is really a battle.' },
  { sage: 'marcus', source: 'Meditations 4.49', theme: 'adversity', text: 'Be like the promontory against which the waves continually break, but it stands firm and tames the fury of the water around it.' },
  { sage: 'epictetus', source: 'Enchiridion 11', theme: 'control', text: 'Never say about anything, I have lost it, but say I have restored it.' },
  { sage: 'marcus', source: 'Meditations 5.1', theme: 'action', text: 'In the morning when thou risest unwillingly, let this thought be present,—I am rising to the work of a human being.' },
  { sage: 'seneca', source: 'Letters 76.3', theme: 'character', text: 'As long as you live, keep learning how to live.' },
  { sage: 'marcus', source: 'Meditations 7.22', theme: 'kinship', text: 'It is peculiar to man to love even those who do wrong.' },
  { sage: 'epictetus', source: 'Enchiridion 50', theme: 'action', text: 'How long will you then still defer thinking yourself worthy of the best things?' },
  { sage: 'marcus', source: 'Meditations 4.3', theme: 'control', text: 'Nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul.' },
  { sage: 'seneca', source: 'Letters 71.3', theme: 'action', text: 'When a man does not know what harbour he is making for, no wind is the right wind.' },
  { sage: 'marcus', source: 'Meditations 7.47', theme: 'nature', text: 'Look round at the courses of the stars, as if thou wert going along with them.' },
  { sage: 'epictetus', source: 'Enchiridion 15', theme: 'character', text: 'Remember that in life you ought to behave as at a banquet.' },
  { sage: 'marcus', source: 'Meditations 8.47', theme: 'judgment', text: 'If thou art pained by any external thing, it is not this thing that disturbs thee, but thy own judgment about it. And it is in thy power to wipe out this judgment now.' },
  { sage: 'marcus', source: 'Meditations 9.4', theme: 'character', text: 'He who does wrong does wrong against himself. He who acts unjustly acts unjustly to himself, because he makes himself bad.' },
  { sage: 'marcus', source: 'Meditations 4.43', theme: 'time', text: 'Time is like a river made up of the events which happen, and a violent stream; for as soon as a thing has been seen, it is carried away.' },
  { sage: 'marcus', source: 'Meditations 7.69', theme: 'character', text: 'The perfection of moral character consists in this, in passing every day as the last.' },
  { sage: 'marcus', source: 'Meditations 6.48', theme: 'kinship', text: 'When thou wishest to delight thyself, think of the virtues of those who live with thee.' },
  { sage: 'marcus', source: 'Meditations 7.61', theme: 'adversity', text: "The art of life is more like the wrestler's art than the dancer's." },
];

/** Whole days since 1970-01-01 on the wearer's own calendar. */
export function dayNumber(date: Date, timeZone?: string): number {
  if (!timeZone) return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5;
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(date)
    .split('-')
    .map(Number);
  return Date.UTC(y!, m! - 1, d!) / 864e5;
}

/** Every quote appears once per cycle. App and widget share this, so they always agree. */
export function quoteFor(day: number): Quote {
  return QUOTES[((day % QUOTES.length) + QUOTES.length) % QUOTES.length]!;
}

export function dateLabel(day: number): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(day * 864e5);
}
