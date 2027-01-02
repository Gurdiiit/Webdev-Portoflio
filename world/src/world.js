// Everything the shaders share. One object of numbers; film.js writes them, the shaders read them.
// Metres, seconds. y up, x east (the horizon), z south (the camera's side). Sea level is y = 0.
import { Color, Vector2, Vector3, Vector4 } from 'three/webgpu';
import { uniform } from 'three/tsl';

export const R = 60;                 // the sun's radius
export const AFLOAT = 14;            // height of its centre, in the dock and afloat
export const PIER = { z: 80, y: 2.2, half: 1.2, from: -84, to: 260, head: 3.1 };

const c = (hex, k = 1) => new Color(hex).multiplyScalar(k);

export const W = {
  time: uniform(0),                  // the world's clock: slows down and stops
  real: uniform(0),                  // the visitor's clock: never stops
  pixel: uniform(0.0006),            // width of one pixel at a distance of 1 m

  // the ball
  sun: uniform(new Vector3(-240, AFLOAT, 0)),
  spin: uniform(0),                  // turned about its upright axis
  tilt: uniform(0),                  // rolled back (+) or forward (-) along the way it travels
  glow: uniform(1),                  // how bright the light inside is
  level: uniform(1.1),               // how full it is: -1 empty, 1 full
  open: uniform(0),                  // 0 closed, 1 every plate turned open
  hatch: uniform(0),                 // the lid at the top, 1 open
  afloat: uniform(1),                // 1 when it stands in water
  speed: uniform(0),                 // metres a second through the water
  rip: uniform(new Vector4(9, 0, 9, 0)),     // two ripples over the plates: how far round (radians), how strong
  rip2: uniform(new Vector4(9, 0, 9, 0)),
  tow: uniform(new Vector3(1, 0, 0)),        // where the rope is fastened, seen from the middle
  core: uniform(c('#ffdfae', 7)),    // colour and strength of the light inside
  halo: uniform(c('#ffe0b8', 0.026)),    // what the air does with it
  ball: uniform(c('#ffd9ab', 1)),    // the whole ball seen as one lamp

  // sky
  skyTop: uniform(c('#071120')),
  skyMid: uniform(c('#10263c')),
  skyLow: uniform(c('#2b5068')),
  skyEast: uniform(c('#38647c')),
  east: uniform(new Vector2(1, 0)),  // where the day comes from
  eastTight: uniform(2),
  lowThin: uniform(9),
  cloud: uniform(c('#0d1a26')),      // light the clouds have caught from the moon or the sun
  cloudLow: uniform(c('#0d1a26')),   // and from the sky
  cloudy: uniform(0.3),              // how thick a cloud must be to be seen: fewer and smaller when higher
  cloudMost: uniform(0.6),           // how much the thickest hides
  trail: uniform(0),                 // how far the stars have turned while the world stood still (radians)
  point: uniform(new Vector3(0, -1, 0)), pointed: uniform(0),       // where the visitor points, and how much that counts
  metA0: uniform(new Vector4(0, 1, 0, -99)), metB0: uniform(new Vector4(1, 0, 0, 1)),     // two shooting stars: from and when, to and how long
  metA1: uniform(new Vector4(0, 1, 0, -99)), metB1: uniform(new Vector4(1, 0, 0, 1)),
  stars: uniform(1),
  haze: uniform(1 / 5200),
  amb: uniform(c('#2c4a63', 1)),     // light from the sky on things
  ambLow: uniform(c('#0a141d', 1)),
  keyDir: uniform(new Vector3(-0.45, 0.62, 0.64).normalize()),
  key: uniform(c('#a8c8ea', 0.75)),   // moon at night, the risen sun by day

  // dock
  lamp: Array.from({ length: 6 }, () => uniform(0)),   // the six floodlights
  lampSum: uniform(0),
  spark: uniform(0),                 // the blink where his hammer meets the plate
  sparkAt: uniform(new Vector3(0, -900, 0)),
  spill: uniform(0),                 // the melt pouring into the top of the ball
  shafts: uniform(0),                // light through the gaps, seen in mist or water
  dry: uniform(1),                   // 1 while the sea is kept out of the dock
  mist: uniform(c('#9fb6cc', 1)),

  // city
  awake: uniform(0.05),              // share of windows with a light on
  windows: uniform(1.6),             // how bright they are
  street: uniform(0.5),              // street lamps
  reach: uniform(4000),              // the sun reaches everything higher than this (m)

  // sea
  under: uniform(0),                 // 1 while the camera is under water
  seaDeep: uniform(c('#02070c')),
  seaLit: uniform(c('#2f6a68')),     // colour the water gives to light inside it
  chop: uniform(1),
  drift: uniform(new Vector2(0, 0)), // the water moves past the ball
};

export const col = c;
