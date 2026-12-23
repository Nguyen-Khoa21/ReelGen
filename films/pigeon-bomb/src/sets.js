// All sets of the film: the lab half and the tech half.
import { labBuilders, labCards } from './sets_lab.js';
import { techBuilders, techCards } from './sets_tech.js';
export const builders = { ...labBuilders, ...techBuilders };
export const cards = [...labCards, ...techCards];
