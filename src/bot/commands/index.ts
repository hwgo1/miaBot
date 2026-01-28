import { play } from "./play";
import { pause } from "./pause";
import { queue } from "./queue";
import { stop } from "./stop";
import { skip } from "./skip";
import { resume } from "./resume";
import { loop } from "./loop";
import type { Command } from "../../shared/types";

export const commands: Command[] = [
  play,
  pause,
  queue,
  resume,
  skip,
  stop,
  loop,
];
