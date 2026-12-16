'use strict';
// Patch the pinned upstream source in the temporary build checkout only.
// Fail closed if the upstream source changes. Both production and trials use this.
const fs=require('node:fs');
const path=require('node:path');
const file=path.join(process.argv[2]||'.','RealTimeEngine.ts');
let source=fs.readFileSync(file,'utf8');
function replace(old,next){if(source.split(old).length!==2)throw Error('Pinned engine patch anchor mismatch: '+old.slice(0,80));source=source.replace(old,next);}
replace('        this.resetPlayersToFormation();\n\n        const player = this.closestPlayerTo(side,',`        this.resetPlayersToFormation();
        // Kick-off: all players in their own half; opponents outside centre circle.
        for (const p of this.state.players) {
            if (!p.onPitch || p.redCard) continue;
            const direction = this.attackDirection(p.side);
            const center = pitch.length / 2;
            const cy = pitch.width / 2;
            p.x = direction > 0 ? Math.min(p.x, center - 0.2) : Math.max(p.x, center + 0.2);
            if (p.side !== side && Math.hypot(p.x-center,p.y-cy)<9.15) {
                p.x = center - direction * Math.sqrt(9.15*9.15-(p.y-cy)*(p.y-cy)) - direction*0.01;
            }
            p.target = {x:p.x,y:p.y};
            p.currentIntent = this.intent('hold_shape', p.target);
        }

        const player = this.closestPlayerTo(side,`);
replace('const goalLineX = this.state.ball.x < 0 ? 0 : pitch.length;', 'const goalLineX = this.state.ball.x <= 0 ? 0 : pitch.length;');
fs.writeFileSync(file,source);
console.log('Applied FM06A.4B kick-off and goal-line fixes');
