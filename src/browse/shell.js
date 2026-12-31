// Header, foot and lime button, standing in for the ones each version of the site will bring.
import { make, talkButton } from './kit.js';
import { talkTo } from './content.js';
import './kit.css';

export function shell(page) {
  const look = document.documentElement.dataset.look;
  const to = (p) => `./${look}-${p}.html`;
  const here = (p) => (p === page ? ' aria-current="page"' : '');
  document.body.prepend(make(`<header class="bar"><a class="bar__name" href="./index.html">Daybreak Labs</a>
    <nav aria-label="Pages"><a href="${to('work')}"${here('work')}>Work</a><a href="${to('solutions')}"${here('solutions')}>Solutions</a><a href="#about">About</a></nav></header>`));
  document.body.append(make(`<footer class="foot"><p>Daybreak Labs. Every project here is labelled for what it is: a preview build or a proposal.</p>
    <nav aria-label="More"><a href="${to('work')}">Work</a><a href="${to('solutions')}">Solutions</a><a href="#about">About</a><a href="${talkTo()}">Contact</a><a href="https://www.linkedin.com/in/gurdit-s-444726118">LinkedIn</a><a href="https://github.com/Gurdiiit">GitHub</a></nav></footer>`));
  return { talk: talkButton(document.body) };
}
