import { execSync } from 'node:child_process';

const files = execSync('git ls-files public/Images').toString().split('\n');

const needed = ['rotate.png', 'move.png', 'discard.png'];
for (const c of ['pink', 'yellow', 'green', 'blue']) needed.push(`${c}Castle.png`);

const crowns = {
    yellow: [0,0,0,0,0,1], darkGreen: [0,0,0,0,1,1], blue: [0,0,0,0,1,1],
    lightGreen: [0,0,0,0,1,2], brown: [0,0,0,0,1,2], grey: [0,1,2,2,2,3]
};
for (const [colour, list] of Object.entries(crowns)) {
    list.forEach((n, i) => needed.push(`${colour}${i}Crowns${n}.png`));
}

for (const name of needed) {
    const path = `public/Images/${name}`;
    if (files.includes(path)) continue;
    const near = files.find(f => f.toLowerCase() === path.toLowerCase());
    console.log(near ? `WRONG CASE: git has ${near}, code wants ${path}` : `MISSING: ${path}`);
}
console.log('Check finished');