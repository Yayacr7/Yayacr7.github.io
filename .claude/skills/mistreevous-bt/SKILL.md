---
name: mistreevous-bt
description: >
  Runs JavaScript and TypeScript behavior trees with Mistreevous. Use it for Rekindle
  Hunter patrol, search, and chase decisions, and for civilian reactions.
---

# mistreevous-bt

Mistreevous is a lightweight behavior tree library for Node and the browser, with a small DSL or JSON definitions. It decides what a Rekindle Hunter or civilian should do; a navmesh then moves the agent.

- GitHub: https://github.com/nikkorn/mistreevous
- License: MIT
- npm: `mistreevous` 4.3.1
- Install: `npm install mistreevous`

## How Opus 5.6 should invoke this

Invoke this skill for AI decision logic. Implement the action and condition names yourself. They are not built in. Step the tree from the game loop.

## Usage

```js
import { State, BehaviourTree } from "mistreevous";

const definition = `root {
  selector {
    sequence {
      condition [CanSeePlayer]
      action [Chase]
    }
    sequence {
      condition [HeardPlayer]
      action [Search]
    }
    action [Patrol]
  }
}`;

const hunter = {
  CanSeePlayer: () => seesPlayer() ? State.SUCCEEDED : State.FAILED,
  HeardPlayer: () => heardPlayer() ? State.SUCCEEDED : State.FAILED,
  Chase: () => { chase(); return State.RUNNING; },
  Search: () => { search(); return State.RUNNING; },
  Patrol: () => { patrol(); return State.RUNNING; },
};

const tree = new BehaviourTree(definition, hunter);
tree.step();
```

Leaf results are `State.SUCCEEDED`, `State.FAILED`, or `State.RUNNING`. A running leaf is revisited on the next `step()`. `selector` and `condition` are real Mistreevous nodes. Optional constructor options include `getDeltaTime` for `wait` nodes and a seeded `random`.

## Verify

1. The tree starts in patrol.
2. It switches to chase when line of sight succeeds.
3. It searches after the player is lost.
