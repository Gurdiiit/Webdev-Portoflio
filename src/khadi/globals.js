// The theme's hero script expects GSAP and its plugins as globals, the way the theme loads them.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { CustomEase } from 'gsap/CustomEase';

Object.assign(window, { gsap, ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, CustomEase });
