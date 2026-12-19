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
