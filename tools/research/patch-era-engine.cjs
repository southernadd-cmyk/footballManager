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
replace("    private resolveFirstTouch(action: ActiveBallAction): RealTimeMatchEvent[] {", "    // 1990-91: goalkeeper handling of a teammate's pass was permitted.\n    private eraCanHandle(player: SimulatedPlayer, position: Vector2): boolean {\n        const depth = this.attackDirection(player.side) > 0 ? position.x : pitch.length-position.x;\n        return player.role === Position.GK && depth >= 0 && depth <= 16.5\n            && Math.abs(position.y-pitch.width/2) <= 20.16;\n    }\n\n    private resolveFirstTouch(action: ActiveBallAction): RealTimeMatchEvent[] {");
replace("            return [this.createEvent('receive', receiver, action.from, roll < firstTouchChance * 0.82 ? 'clean_receive' : 'heavy_touch_retained')];", "            if (receiver.side === action.from.side && this.eraCanHandle(receiver, receiver)) {\n                receiver.actionCooldown = 1;\n                return [this.createEvent('receive', receiver, action.from, 'era_backpass_collected')];\n            }\n            return [this.createEvent('receive', receiver, action.from, roll < firstTouchChance * 0.82 ? 'clean_receive' : 'heavy_touch_retained')];");
replace("return this.createEvent('goalkeeper_claim', goalkeeper, action.from, 'sweeper_keeper');", "return this.createEvent('goalkeeper_claim', goalkeeper, action.from, this.eraCanHandle(goalkeeper, goalkeeper) ? 'sweeper_keeper' : 'sweeper_foot_control');");
replace("    private isPenaltyFoul(defendingSide: TeamSide, position: Vector2): boolean {\n        const ownGoal = this.goalCenterAgainst(this.oppositeSide(defendingSide));\n        const depth = 14 + (100 - this.state.referee.penaltyThreshold) / 100 * 4;\n        const inPenaltyDepth = ownGoal.x === 0\n            ? position.x <= depth\n            : position.x >= pitch.length - depth;\n        const inPenaltyWidth = Math.abs(position.y - pitch.width / 2) <= 20.16;\n\n        return inPenaltyDepth && inPenaltyWidth;\n    }","    private isPenaltyFoul(defendingSide: TeamSide, position: Vector2): boolean {\n        return this.ballIsInPenaltyArea(defendingSide, position);\n    }");
replace("    private ballIsInPenaltyArea(defendingSide: TeamSide, position: Vector2): boolean {\n        const ownGoal = this.goalCenterAgainst(this.oppositeSide(defendingSide));\n        const inPenaltyDepth = ownGoal.x === 0\n            ? position.x <= 18\n            : position.x >= pitch.length - 18;\n        const inPenaltyWidth = Math.abs(position.y - pitch.width / 2) <= 22;\n\n        return inPenaltyDepth && inPenaltyWidth;\n    }","    private ballIsInPenaltyArea(defendingSide: TeamSide, position: Vector2): boolean {\n        const depth = this.attackDirection(defendingSide) > 0 ? position.x : pitch.length - position.x;\n        return depth >= 0 && depth <= 16.5 && Math.abs(position.y - pitch.width / 2) <= 20.16;\n    }");
replace("        const position = this.clampPoint({\n            x: this.state.ball.x,\n            y: this.state.ball.y,\n        });\n\n        if (this.isPenaltyFoul(defender.side, position))","        const position = this.clampPoint({x:fouledPlayer.x,y:fouledPlayer.y});\n\n        if (this.isPenaltyFoul(defender.side, position))");
replace("        const repeatedFoulRisk = defender.foulsCommitted >= 3 ? 0.18 : defender.foulsCommitted >= 2 ? 0.08 : 0;","        if (defender.redCard || !defender.onPitch) return [];\n        // Model a small proportion of late challenges as serious foul play.\n        // Denial of a clear goalscoring opportunity is a separate contextual decision.\n        const direction = this.attackDirection(fouledPlayer.side);\n        const goal = this.goalCenterAgainst(fouledPlayer.side);\n        const goalDistance = this.distance(fouledPlayer, goal);\n        const covering = this.playersForSide(defender.side).some(p =>\n            p !== defender && p.role !== Position.GK &&\n            (p.x - fouledPlayer.x) * direction > 0 &&\n            this.distance(p, fouledPlayer) < 12);\n        const denial = goalDistance < 22 && Math.abs(fouledPlayer.y-goal.y)<12 &&\n            this.attackDirection(fouledPlayer.side)*(fouledPlayer.x-defender.x)>0 &&\n            !covering;\n        const seriousChance = this.clamp(0.008 + defender.aggressionRisk * 0.025 + defender.tackleTimingRisk * 0.02, 0.008, 0.06);\n        const severityRoll = this.random();\n        if (denial || severityRoll < seriousChance) {\n            this.applyRedCard(defender);\n            return [this.createEvent('red_card', defender, fouledPlayer, denial ? 'denial_of_goalscoring_opportunity' : 'serious_foul_play')];\n        }\n        const repeatedFoulRisk = defender.foulsCommitted >= 3 ? 0.18 : defender.foulsCommitted >= 2 ? 0.08 : 0;");
fs.writeFileSync(file,source);
console.log('Applied FM06A.4B kick-off and goal-line fixes');
