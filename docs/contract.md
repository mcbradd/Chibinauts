# Shared contract proposal

All local TS imports include .ts. Cells row major y*13+x, 0–90. Directions -13,1,13,-1. Pure state JSON. Integrator owns types.ts. Host calls advance every 100ms. Snapshot after each tick. Actions scoped to turn and phase by transport.

```ts
export type Dir = -13 | 1 | 13 | -1;
export type Phase = "board" | "build" | "ready" | "race" | "score" | "final";
export type Stamp = {cell:number; word:string};
export type Runner = {cell:number; done:boolean; wait:number};
export type State = {turn:number; phase:Phase; left:number; humans:boolean[]; scores:number[]; start:number; end:number; stamps:Stamp[]; runners:Runner[]; delta:number};
export type Action = {kind:"place";cell:number;word:string}|{kind:"undo"|"go"}|{kind:"move";dir:Dir};
export type Effect = "solid"|"reset"|"slow"|"slide"|"jump"|"clear";
```

- maps.ts exports maps array of {name:string, walls:number[], color:string}, defaults(turn:number,start:number):number returning legal exit.
- words.ts exports nouns:string[], adjectives:string[], parse(word:string):Effect|null, effect(stamps:Stamp[],cell:number):Effect. Missing = clear.
- physics.ts exports step(s:State,cell:number,dir:Dir):Runner and path(s:State,cell:number):Dir[]|null. Step sets wait in ticks. Path guarantees safe ordinary steps.
- match.ts exports create(humans:boolean[]):State, advance(s:State):void, act(s:State,seat:number,a:Action):string (empty success). bots.ts exports buildBot(s:State):Action|null, pilot(s:State,seat:number):Dir|null.
- art.ts exports drawCourse(ctx:CanvasRenderingContext2D,s:State):void drawing at 1040×560, cell 80. cast.ts exports drawCast(ctx:CanvasRenderingContext2D,s:State,seat:number,time:number,reduced:boolean):void same space, time ms.
- sound.ts exports cue(name:"place"|"ready"|"go"|"finish"|"score"|"win"|"error",enabled:boolean):void and silence():void.
- editor.ts exports editor(root:HTMLElement,send:(a:Action)=>void):{update(s:State):void;tap(cell:number):void}. Recreate each build. Own scoped editor.css imported by integrator.
- panels.ts exports panel(root:HTMLElement,s:State,seat:number):void for board/score/final only. Own scoped panels.css imported by integrator.
- room.ts exports host(onSeats:(humans:boolean[])=>void,onInput:(seat:number,a:Action,turn:number,phase:Phase)=>void,onLost:(reason:string)=>void):Promise<{code:string;start():void;publish(s:State):void;close():void}> and join(code:string,onState:(s:State)=>void,onLost:(reason:string)=>void):Promise<{seat:number;send(a:Action,s:State):void;close():void}>.

## Event boundaries

Integrator reacts to phase edges once per (turn,phase) for ready, go, score and win. Place on increased stamp count, finish on local false to true, error on local rejection. No fan-out of six arrival sounds. Repeated identical snapshots do nothing. No queued playback after mute, navigation or teardown. Unlock with user gesture. Verify in Gate 2.

## Simulation fixtures

Cell zero and 90 always floor. Missing start/end = -1. Zero-based seats/turn, -1 viewer. Wait=2 ticks for floor, 6 slow. Slide until non-slide or obstacle. Jump up to three cells total, stop on collision, reset or exit. Never wrap. Route uses only clear cells, length <=50. Water adjacent orthogonally to fire clears it. Nouns rock tree crate fire spike water mud ice spring star. Water/mud slow, star/spring jump. Adjectives frozen fiery sticky bouncy override to slide reset slow jump. Lowercase single spaces. Door commands use empty word. CPU build actions paced by match. CPU pilots called once per available tick. score lasts 4s, board 3s, ready 2s. Room join accepts only before start. Canonical input, bound peer seat, matching turn and phase, and throttle by runner wait.

## Presentation fixture

Keep gate outline and top 18 of 80 world pixels clear of faces, or repaint the symbol over the crowd. Preserve static identity, safe steam versus flame and overlap count when motion is reduced. Draw from snapshots without accumulating particles. Discard effects on phase exit. Editor width 32vw, max 340px, height at least 250px at 640×360. Panels receive width 96vw and height 75svh. Integrator owns external timer, identity and score strip. Gate 2 includes repeated states, expiry during typing, rotation and armed selection, occupied gate and eight stamps. Record Chromium 640×360 draw cost target p95 under 16 ms, separate from device frame pacing.

## Tick and edge order

While left>0 accept an eligible movement immediately. On advance, decrement waits to zero, let eligible CPU pilots act, then decrement remaining time and settle. Human input can arrive before next advance. Fifty ordinary moves consume at most 100 ticks. First state silently establishes baseline. Place sounds only for local accepted placements. Finish spark or steady mark keyed to done, sound on local false to true only. No state survives a rematch.
