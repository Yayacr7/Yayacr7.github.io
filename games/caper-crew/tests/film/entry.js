// The capture build: the real game plus the test bot, drawn one frame at a time.
import './flag.js';
import { bot } from '../bot.mjs';
import '../../src/main.js';
window.__ccBot = bot;
