import { campbell } from './campbell.js';
import { meiLing } from './mei-ling.js';
import { otacon } from './otacon.js';
import { nastasha } from './nastasha.js';
import { deepthroat } from './deepthroat.js';

export const CHARACTERS = [deepthroat, campbell, meiLing, otacon, nastasha];

export function getCharacter(id) {
  return CHARACTERS.find(character => character.id === id) || null;
}
