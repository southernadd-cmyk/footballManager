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
replace("        const repeatedFoulRisk = defender.foulsCommitted >= 3 ? 0.18 : defender.foulsCommitted >= 2 ? 0.08 : 0;","        if (defender.redCard || !defender.onPitch) return [];\n        // Model a small proportion of late challenges as serious foul play.\n        // Denial of a clear goalscoring opportunity is a separate contextual decision.\n        const direction = this.attackDirection(fouledPlayer.side);\n        const goal = this.goalCenterAgainst(fouledPlayer.side);\n        const goalDistance = this.distance(fouledPlayer, goal);\n        const covering = this.playersForSide(defender.side).some(p =>\n            p !== defender && p.role !== Position.GK &&\n            (p.x - fouledPlayer.x) * direction > 0 &&\n            this.distance(p, fouledPlayer) < 12);\n        const denial = goalDistance < 17 && Math.abs(fouledPlayer.y-goal.y)<9 &&\n            this.attackDirection(fouledPlayer.side)*(fouledPlayer.x-defender.x)>0 &&\n            !covering;\n        const seriousChance = this.clamp(0.003 + defender.aggressionRisk * 0.009 + defender.tackleTimingRisk * 0.008, 0.003, 0.025);\n        const severityRoll = this.random();\n        // FM26: a referee judged a clear goalscoring chance; not every such foul was a sending-off.\n        if ((denial && this.random() < ERA_DISCIPLINE.denial) || severityRoll < seriousChance) {\n            this.applyRedCard(defender);\n            return [this.createEvent('red_card', defender, fouledPlayer, denial ? 'denial_of_goalscoring_opportunity' : 'serious_foul_play')];\n        }\n        const repeatedFoulRisk = defender.foulsCommitted >= 3 ? 0.18 : defender.foulsCommitted >= 2 ? 0.08 : 0;");
replace("    private placePlayersForRestart(restart: RestartState, taker: SimulatedPlayer): void {\n        this.updateTacticalTargetPositions();\n\n        this.state.players.forEach((player) => {\n            if (player === taker) {\n                player.x = restart.position.x;\n                player.y = restart.position.y;\n                player.currentIntent = this.intent('hold_shape', { ...restart.position }, {\n                    duration: 1.5,\n                    urgency: 0.4,\n                    tacticalRisk: 0.05,\n                });\n\n                return;\n            }\n\n            const distanceToRestart = this.distance(player, restart.position);\n\n            if (distanceToRestart < 6) {\n                const direction = player.side === restart.teamSide ? -1 : 1;\n                player.x = this.clamp(player.x + direction * 4, 0, pitch.length);\n            }\n\n            player.currentIntent = this.intent('hold_shape', { ...player.target }, {\n                duration: 2,\n                urgency: 0.35,\n                tacticalRisk: 0.08,\n            });\n        });\n    }","    private placePlayersForRestart(restart: RestartState, taker: SimulatedPlayer): void {\n        this.updateTacticalTargetPositions();\n        const ball = restart.position;\n        const direction = this.attackDirection(restart.teamSide);\n        const goal = this.goalCenterAgainst(restart.teamSide);\n        const opponents = this.playersAgainst(restart.teamSide);\n        const keeper = opponents.find(p => p.role === Position.GK);\n        const place = (p: SimulatedPlayer, target: Vector2) => {\n            const point = this.clampPoint(target);\n            p.x = point.x; p.y = point.y; p.target = {...point};\n            p.currentIntent = this.intent('hold_shape', point, {duration:2,urgency:0.35,tacticalRisk:0.08});\n        };\n        place(taker,ball);\n        if (restart.phase === 'penalty') {\n            if (keeper) place(keeper,{x:goal.x,y:goal.y});\n            const others = this.state.players.filter(p=>p!==taker&&p!==keeper);\n            others.forEach((p,i)=>{\n                // Behind the spot, outside the box and the 9.15m arc.\n                const depth = 21 + Math.floor(i/10)*1.4;\n                place(p,{x:goal.x-direction*depth,y:goal.y+(i%10-4.5)*3});\n            });\n            return;\n        }\n        const clearance = restart.phase==='free_kick'||restart.phase==='corner'||restart.phase==='goal_kick' ? 9.15 : 0;\n        const distanceToGoal = this.distance(ball,goal);\n        const wall = restart.phase==='free_kick' && restart.freeKickKind!=='indirect' && distanceToGoal>=10 && distanceToGoal<=32\n            ? opponents.filter(p=>p!==keeper).slice().sort((a,b)=>this.distance(a,ball)-this.distance(b,ball)).slice(0,4) : [];\n        const ux = distanceToGoal ? (goal.x-ball.x)/distanceToGoal : direction;\n        const uy = distanceToGoal ? (goal.y-ball.y)/distanceToGoal : 0;\n        wall.forEach((p,i)=>{\n            const across=(i-(wall.length-1)/2)*0.9;\n            place(p,{x:ball.x+ux*9.2-uy*across,y:ball.y+uy*9.2+ux*across});\n        });\n        for(const p of this.state.players){\n            if(p===taker||wall.includes(p))continue;\n            let point={x:p.x,y:p.y};\n            if(p.side!==restart.teamSide && clearance && this.distance(point,ball)<clearance){\n                // Try a range of directions, avoiding clipping back inside the required radius.\n                for(let i=0;i<32;i++){\n                    const angle=i*Math.PI/16;\n                    const candidate=this.clampPoint({x:ball.x+Math.cos(angle)*9.2,y:ball.y+Math.sin(angle)*9.2});\n                    if(this.distance(candidate,ball)>=clearance){point=candidate;break;}\n                }\n            }\n            if(restart.phase==='goal_kick'&&p.side!==restart.teamSide&&this.ballIsInPenaltyArea(restart.teamSide,point)){\n                point.x=direction>0?16.6:pitch.length-16.6;\n            }\n            place(p,point);\n        }\n    }");

// Keep trajectory, block and score resolution intact; tune only accuracy and save odds.
replace("pitch.goalWidth * 3.2 * (1.08 - quality)","pitch.goalWidth * 2.0 * (1.08 - quality)");
replace("0.48 + goalkeeperQuality * 0.34 - action.quality * 0.28, 0.34, 0.82","0.32 + goalkeeperQuality * 0.32 - action.quality * 0.30, 0.18, 0.72");
replace("if (inGoalFrame && this.random() > saveChance)","if (inGoalFrame && (!goalkeeper || this.random() > saveChance))");
// FM13A: maintain a recognisable team shape, with assigned press/recovery duties.
// These changes operate on simulation intents, not rendered player coordinates.
replace('    private decidePlayerIntents(): void {', `    // One designated challenger per side. A two-metre preference for the
    // existing challenger prevents rapid hand-offs between equally close players.
    private eraChallenger: Record<TeamSide, string | null> = {home:null,away:null};

    private eraAssignChallengers(): void {
        const owner = this.state.ball.owner;
        const ball = this.state.secondBall || this.state.ball;
        const pass = this.state.activeBallAction?.type === 'pass' ? this.state.activeBallAction : null;
        for (const side of ['home','away'] as TeamSide[]) {
            if (owner?.side === side || (!owner && pass?.teamSide === side)) {
                this.eraChallenger[side] = null;
                continue;
            }
            const eligible = this.playersForSide(side).filter(p =>
                p.onPitch && !p.redCard && p.injurySeverity !== 'forced'
                && (p.role !== Position.GK || this.eraCanHandle(p,ball))
                && (!owner || this.distance(p,owner) < this.pressDistance(p,owner))
            ).sort((a,b)=>this.distance(a,ball)-this.distance(b,ball));
            const nearest = eligible[0];
            const previous = eligible.find(p=>p.id===this.eraChallenger[side]);
            this.eraChallenger[side] = nearest
                ? (previous && this.distance(previous,ball)<=this.distance(nearest,ball)+2 ? previous.id : nearest.id)
                : null;
        }
    }

    private decidePlayerIntents(): void {
        this.eraAssignChallengers();`);
replace('        const distanceToBall = this.distance(player, this.state.ball);\n        const closest = this.closestPlayerTo(player.side, this.state.ball);\n\n        if (closest === player || distanceToBall < 8) {',
        '        if (this.eraChallenger[player.side] === player.id) {');
replace(`        const distanceToBall = this.distance(player, secondBall);
        const closestTeamPlayer = this.closestPlayerTo(player.side, secondBall);
        const closestPlayer = this.closestPlayer(secondBall);
        const anticipation = player.attributes.anticipation / 20;
        const aggression = player.attributes.aggression / 20;
        const canContest = distanceToBall < 14 + (anticipation + aggression) * 3;

        if (closestTeamPlayer === player || (closestPlayer === player && canContest) || distanceToBall < 7) {`,
        `        const anticipation = player.attributes.anticipation / 20;
        if (this.eraChallenger[player.side] === player.id) {`);
replace('        const pressDistance = this.pressDistance(player, ballOwner);\n\n        if (this.distance(player, ballOwner) < pressDistance) {',
        '        if (this.eraChallenger[player.side] === player.id) {');
replace('        if (defencePositions.includes(player.role) && this.distance(player, ballOwner) < 22) {',
        '        if (defencePositions.includes(player.role) && this.distance(player, ballOwner) < 18) {');
replace(`            x: ballOwner.x + direction * 4,
            y: ballOwner.y,`,
        `            x: player.target.x + this.clamp(ballOwner.x - player.target.x + direction * 4, -8, 8),
            y: player.target.y + this.clamp((ballOwner.y - player.target.y) * 0.33, -6, 6),`);
replace(`            x: (player.target.x + ballOwner.x) / 2,
            y: (player.target.y + ballOwner.y) / 2,`,
        `            x: player.target.x + this.clamp((ballOwner.x - player.target.x) * 0.24, -7, 7),
            y: player.target.y + this.clamp((ballOwner.y - player.target.y) * 0.22, -6, 6),`);
replace('const towardBall = this.distance(player, ball) < 24 ? 0.18 : 0.08;',
        'const towardBall = hasBall ? 0.06 : 0.12;');
replace('                player.target = this.clampPoint(target);',
        `                // Keep wide lanes open and centre-backs behind the play.
                if (player.role === Position.GK) {
                    const depth = direction > 0 ? ball.x : pitch.length-ball.x;
                    target.x = direction > 0 ? this.clamp(3+depth*0.07,3,9) : pitch.length-this.clamp(3+depth*0.07,3,9);
                    target.y = pitch.width/2 + this.clamp((ball.y-pitch.width/2)*0.18,-4,4);
                }
                player.target = this.clampPoint(target);`);
replace('        if (this.isWideDefender(player) && distanceToBall < 34 && player.x * direction <= ballOwner.x * direction) {',
        `        if (player.role === Position.GK) return this.intent('hold_shape',{...player.target},{duration:2,urgency:0.35});
        const sameFlank = (player.target.y<pitch.width/2)===(ballOwner.y<pitch.width/2);
        const runner = this.playersForSide(player.side).filter(p=>p!==ballOwner&&p.onPitch&&!p.redCard&&p.injurySeverity!=='forced'&&midfieldPositions.includes(p.role))
            .sort((a,b)=>this.distance(a.target,ballOwner)-this.distance(b.target,ballOwner))[0];
        if (this.isWideDefender(player) && sameFlank && this.isWideCarrier(ballOwner) && distanceToBall < 26 && player.x * direction <= ballOwner.x * direction) {`);
replace('if (midfieldPositions.includes(player.role) && this.isWideCarrier(ballOwner) && advancedBall && distanceToBall < 30)',
        'if (player === runner && sameFlank && this.isWideCarrier(ballOwner) && advancedBall && distanceToBall < 24)');
replace('if (midfieldPositions.includes(player.role) && advancedBall)',
        'if (player === runner && advancedBall && distanceToBall < 24)');
replace('if (attackPositions.includes(player.role) && distanceToBall > 12)',
        'if (attackPositions.includes(player.role) && distanceToBall > 12 && (player.x-ballOwner.x)*direction < 23)');
replace(`        const laneOffset = player.y < ballOwner.y ? -5 : 5;

        return this.clampPoint({
            x: player.target.x + direction * 5,
            y: player.target.y + laneOffset,
        });`,
        `        const laneOffset = player.target.y < ballOwner.y ? -4 : 4;
        const behind = defencePositions.includes(player.role) ? -3 : 3;
        return this.clampPoint({
            x: player.target.x + direction * behind,
            y: player.target.y + laneOffset,
        });`);
replace(`        return this.clampPoint({
            x: player.x + direction * 16,
            y: player.y + (pitch.width / 2 - player.y) * 0.25,
        });`,
        `        const ball = this.state.ball;
        const defenders = this.playersAgainst(player.side).map(p=>p.x*direction).sort((a,b)=>b-a);
        const line = Math.max(ball.x*direction,defenders[1]??ball.x*direction);
        const ahead = Math.min(player.target.x*direction+10,ball.x*direction+24,line-1);
        return this.clampPoint({
            x: ahead*direction,
            y: player.target.y,
        });`);
// Gentle teammate separation on non-contesting movement only. No player is
// teleported and opposing players may still challenge, intercept and tackle.
replace(`            const intentTarget = player.currentIntent.target;
            const speed = this.playerSpeed(player);`,
        `            let intentTarget = player.currentIntent.target;
            const protectedIntents: PlayerIntentType[] = ['press','recover','attack_second_ball','receive_pass','dribble','pass','shoot'];
            if (player !== this.state.ball.owner && !protectedIntents.includes(player.currentIntent.type)) {
                let dx=0,dy=0;
                for (const mate of this.playersForSide(player.side)) {
                    if (mate===player || !mate.onPitch || mate.redCard) continue;
                    const x=player.x-mate.x,y=player.y-mate.y,d=Math.hypot(x,y);
                    if (d>=3) continue;
                    if (d<0.001) {dy += player.id < mate.id ? -3 : 3;continue;}
                    dx += x/d*(3-d);dy += y/d*(3-d);
                }
                intentTarget=this.clampPoint({x:intentTarget.x+this.clamp(dx,-3,3),y:intentTarget.y+this.clamp(dy,-3,3)});
            }
            const speed = this.playerSpeed(player);`);
// Allow the receiver to take a touch and give the rest of the team time to
// move. Prefer progressive passes when not under pressure rather than
// repeatedly playing short passes between the same nearby players.
replace('const passChance = 0.12 + tempo * 0.22 + this.stylePassFrequencyBonus(tactics.style);','const passChance = this.clamp(0.035 + tempo * 0.085 + this.stylePassFrequencyBonus(tactics.style)*0.35 + this.pressureAround(player)*0.035,0.035,0.19);');
replace('receiver.actionCooldown = roll < firstTouchChance * 0.82 ? 0.18 : 0.45;','receiver.actionCooldown = roll < firstTouchChance * 0.82 ? 0.75 : 1.1;');
replace('const forwardWeight = pressure > 0.45 ? -0.12 : 0.08 + tempo * 0.12 + directness * 0.1;','const forwardWeight = pressure > 0.45 ? -0.08 : 0.18 + tempo * 0.16 + directness * 0.12;');
// FM13B: possession-aware phase transitions, intelligent pass lanes and runs.
replace("    private updateTacticalTargetPositions(): void {", `    private eraShapeShift: Record<TeamSide,number> = {home:0,away:0};
    private eraLastPass: {from:string,to:string,possessionId:number,time:number}|null = null;

    private eraPossessingSide(): TeamSide|null {
        // A pass in flight is still attacking possession, rather than a turnover.
        return this.state.ball.owner?.side ?? this.state.activeBallAction?.teamSide ?? null;
    }

    private updateTacticalTargetPositions(): void {`);
replace("            const hasBall = this.state.ball.owner?.side === side;", "            const hasBall = this.eraPossessingSide() === side;");
replace("            const possessionShift = hasBall ? 6 : -4 + (tactics.defensiveLine - 50) * 0.05;", `            const desiredShift = hasBall ? 6 : -4 + (tactics.defensiveLine - 50) * 0.05;
            // Recover quickly when losing possession; build forward gradually.
            // Restart placements keep their immediate, legal shape.
            const blend = this.state.phase !== 'open_play' ? 1 : Math.min(1,this.tickSeconds*(hasBall?1.5:3));
            this.eraShapeShift[side] += (desiredShift-this.eraShapeShift[side])*blend;
            const possessionShift = this.eraShapeShift[side];`);
replace(`            if (!ballOwner) {
                player.currentIntent = this.state.secondBall`,`            if (!ballOwner) {
                if (activePass?.teamSide === player.side && activePass.targetPlayer && activePass.targetPlayer !== player) {
                    // Support the anticipated receiver while the ball travels.
                    player.currentIntent = this.intentForTeammateInPossession(player,activePass.targetPlayer);
                    return;
                }
                player.currentIntent = this.state.secondBall`);
replace("            this.recordSuccessfulPass(action.route || 'open_play', receiver);",`            this.recordSuccessfulPass(action.route || 'open_play', receiver);
            this.eraLastPass={from:action.from.id,to:receiver.id,possessionId:this.state.possession.id,time:this.state.time};`);
replace("    private selectPassTarget(owner: SimulatedPlayer): SimulatedPlayer | null {",`    // How exposed is the interior of a passing lane? Exclude the immediate
    // carrier/receiver zones (already assessed by pressure and receiver space).
    private eraLaneRisk(owner: SimulatedPlayer, target: Vector2): number {
        const dx=target.x-owner.x,dy=target.y-owner.y,length=Math.hypot(dx,dy);
        if (length<1) return 0;
        let risk=0;
        for (const defender of this.playersAgainst(owner.side)) {
            if (!defender.onPitch || defender.redCard) continue;
            const along=((defender.x-owner.x)*dx+(defender.y-owner.y)*dy)/length;
            if (along<3 || along>length-2.5) continue;
            const lateral=Math.abs((defender.x-owner.x)*dy-(defender.y-owner.y)*dx)/length;
            const reach=2.2+Math.min(2,along/14);
            risk=Math.max(risk,this.clamp(1-lateral/reach,0,1));
        }
        return risk;
    }

    private eraReturnPassPenalty(owner: SimulatedPlayer,target: SimulatedPlayer,pressure:number): number {
        const last=this.eraLastPass;
        if (!last || last.possessionId!==this.state.possession.id || this.state.time-last.time>5
            || last.to!==owner.id || last.from!==target.id) return 0;
        // Recycling under pressure is legitimate; only discourage unforced ping-pong.
        return Math.max(0,1-pressure*1.8)*6;
    }

    private selectPassTarget(owner: SimulatedPlayer): SimulatedPlayer | null {`);
replace("            .filter((player) => player !== owner)\n            .map((player) => {", "            .filter((player) => player !== owner && player.onPitch && !player.redCard && player.injurySeverity !== 'forced')\n            .map((player) => {");
replace("                const score = forwardValue * forwardWeight",`                const laneRisk = this.eraLaneRisk(owner,player);
                // Lofted routes can clear an intermediate opponent, unlike a ground pass.
                const lanePenalty = laneRisk * (['cross','switch_of_play'].includes(route)?5:12);
                const score = forwardValue * forwardWeight - lanePenalty - this.eraReturnPassPenalty(owner,player,pressure)`);
replace(`        const point = ['through_ball', 'cross', 'cutback', 'overlap_pass', 'underlap_pass'].includes(route)
            ? this.pointTowards(target, targetIntent, leadDistance)
            : this.pointTowards(target, targetIntent, Math.min(leadDistance, 3));

        return this.clampPassTarget(point);`,`        const point = ['through_ball', 'cross', 'cutback', 'overlap_pass', 'underlap_pass'].includes(route)
            ? this.pointTowards(target, targetIntent, leadDistance)
            : this.pointTowards(target, targetIntent, Math.min(leadDistance, 3));

        if (route === 'through_ball' && target.currentIntent.type==='make_forward_run') {
            const direction=this.attackDirection(owner.side);
            const lead=this.clamp(leadDistance,2,7);
            // The offside snapshot remains at the instant of the kick. Lead the
            // onside runner into available space, not merely to their old feet.
            point.x = (Math.max(point.x*direction,target.x*direction+lead))*direction;
        }
        return this.clampPassTarget(point);`);
// Make forward progression and real onside runs useful, without removing safe resets.
replace("                const score = forwardValue * forwardWeight - lanePenalty - this.eraReturnPassPenalty(owner,player,pressure)",`                const recyclePenalty = forwardValue < -4 ? Math.max(0,1-pressure*2)*4 : 0;
                const keeperPenalty = player.role===Position.GK && progress>-22 ? Math.max(0,1-pressure*2)*5 : 0;
                const score = forwardValue * forwardWeight - lanePenalty - recyclePenalty - keeperPenalty - this.eraReturnPassPenalty(owner,player,pressure)`);
replace("        if (forwardValue < -4) {\n            return 'backward_reset';\n        }",`        if (ownerWide && targetZones.includes('box') && ownerProgress>18 && lateralDistance>12 && forwardValue>=-8) {
            return 'cross';
        }

        if (forwardValue < -4) {
            return 'backward_reset';
        }`);
replace("if (forwardValue > 16 && this.canPlayThroughBall(owner, target))","if (forwardValue > 8 && this.canPlayThroughBall(owner, target))");
replace(`return ownerProgress > 8
            && this.pressureAround(owner) < 0.42
            && this.runnerSeparation(target) > 1.2
            && this.distance(target.currentIntent.target, goal) > 8
            && this.passingLanePressure(owner, target) < 0.48;`,`return ownerProgress > -8
            && this.pressureAround(owner) < 0.48
            && this.distance(target,goal)>10
            && (target.currentIntent.target.x-target.x)*direction >= -1
            && this.eraLaneRisk(owner,target)<0.6
            && this.distance(target,this.nearestOpponent(owner.side,target)??goal)>2.2;`);
replace("return 12 + this.runnerSeparation(target) * 2;","return 10 + this.clamp(this.runnerSeparation(target),0,4)*1.5;");

// FM13C: preserve flank lanes, support overlaps and attack crosses with distinct runners.
replace("        const insideTarget = this.isWideCarrier(player) && this.hasOverlappingSupport(player);",`        const progress = direction > 0 ? player.x : pitch.length-player.x;
        const wide = this.isWideCarrier(player);
        const flankRunner = this.eraFlankRole(player.role) || this.isWideDefender(player);
        const outsideY = player.y<pitch.width/2 ? 8 : pitch.width-8;
        const insideTarget = wide && progress>65 && this.hasOverlappingSupport(player);
        const carryWide = flankRunner && wide && !insideTarget && progress<98;`);
replace("y: player.y + (pitch.width / 2 - player.y) * (insideTarget ? 0.55 : 0.2),",`y: carryWide ? player.y+(outsideY-player.y)*0.55 : player.y + (pitch.width / 2 - player.y) * (insideTarget ? 0.4 : 0.2),`);
replace("&&midfieldPositions.includes(p.role))", "&&midfieldPositions.includes(p.role)&&!this.eraFlankRole(p.role))");
replace("distanceToBall < 26 && player.x * direction <= ballOwner.x * direction", "distanceToBall < 28 && (player.x-ballOwner.x)*direction <= 9 && (ballOwner.x-pitch.length/2)*direction > -18 && (ballOwner.x-pitch.length/2)*direction < 39");
replace("        if (player === runner && sameFlank",`        if (this.eraFlankRole(player.role)) {
            return this.intent('drift_wide', this.driftWideTarget(player,ballOwner), {
                duration:3, urgency:0.68, tacticalRisk:0.34,
            });
        }
        if (this.eraCentralForward(player.role) && this.isWideCarrier(ballOwner) && (ballOwner.x-pitch.length/2)*direction>12) {
            return this.intent('make_forward_run', this.eraCrossRunTarget(player,ballOwner), {
                duration:3, urgency:0.8, tacticalRisk:0.5,
            });
        }

        if (player === runner && sameFlank`);
replace("this.driftWideTarget(player),", "this.driftWideTarget(player,ballOwner),");
replace("            return { ...selected.slot.point };",`            const point={...selected.slot.point};
            if (this.eraCentralForward(role)) point.y = pitch.width/2+(point.y-pitch.width/2)*0.52;
            return point;`);
replace("const outsideLane = player.y < pitch.width / 2 ? 5 : pitch.width - 5;", "const outsideLane = player.target.y < pitch.width / 2 ? 4 : pitch.width - 4;");
replace("x: Math.max(player.target.x * direction, ballOwner.x * direction + 12) * direction,", "x: Math.min(this.eraOnsideLine(player.side,ballOwner)-this.eraRunMargin(player),Math.max(player.target.x*direction,ballOwner.x*direction+12))*direction,");
replace(`    private driftWideTarget(player: SimulatedPlayer): Vector2 {
        const wideY = player.y < pitch.width / 2 ? 8 : pitch.width - 8;

        return this.clampPoint({
            x: player.target.x,
            y: wideY,
        });
    }`,`    private eraFlankRole(role: Position): boolean {
        return [Position.LM,Position.RM,Position.LW,Position.RW].includes(role);
    }

    private eraCentralForward(role: Position): boolean {
        return [Position.LF,Position.RF,Position.CF,Position.ST].includes(role);
    }

    // FM26: how far onside a runner aims to stay. Now and then a runner mistimes it and drifts beyond
    // the line for a few seconds, which is when offsides come from; the spell is fixed by the clock and
    // the player, so a seed replays exactly.
    private eraRunMargin(player: SimulatedPlayer): number {
        let h=0;for(const c of player.id)h=(h*31+c.charCodeAt(0))>>>0;
        const phase=(this.state.time/ERA_OFFSIDE.spell+(h%997)/997)%1;
        return phase<ERA_OFFSIDE.overrun?-ERA_OFFSIDE.beyond:1;
    }

    private eraOnsideLine(side: TeamSide, ball: Vector2): number {
        const d=this.attackDirection(side);
        const defenders=this.playersAgainst(side).filter(p=>p.onPitch&&!p.redCard).map(p=>p.x*d).sort((a,b)=>b-a);
        return Math.max(ball.x*d,defenders[1]??ball.x*d,pitch.length/2*d);
    }

    private eraCrossRunTarget(player: SimulatedPlayer,owner: SimulatedPlayer): Vector2 {
        const d=this.attackDirection(player.side);
        const goal=this.goalCenterAgainst(player.side);
        const y=pitch.width/2+(player.target.y<pitch.width/2?-9:9);
        return this.clampPoint({
            x: Math.min(goal.x*d-10,owner.x*d+18,this.eraOnsideLine(player.side,owner)-this.eraRunMargin(player))*d,
            y: Math.abs(player.target.y-pitch.width/2)<3 ? pitch.width/2 : y,
        });
    }

    private driftWideTarget(player: SimulatedPlayer,owner: SimulatedPlayer): Vector2 {
        const wideY = player.target.y < pitch.width / 2 ? 8 : pitch.width - 8;
        const d=this.attackDirection(player.side);
        const goal=this.goalCenterAgainst(player.side);
        const x=Math.min(goal.x*d-7,this.eraOnsideLine(player.side,owner)-this.eraRunMargin(player),Math.max(player.target.x*d,owner.x*d+9));
        return this.clampPoint({x:x*d,y:wideY});
    }`);
replace("                    + this.passRouteSelectionBonus(route, owner, player)",`                    + (this.eraFlankRole(player.role) && !this.isWideCarrier(owner) && this.isWideCarrier(player) && forwardValue > 1 && opponentDistance>3 ? 5 : 0)
                    + this.passRouteSelectionBonus(route, owner, player)`);
replace("            return isAhead && this.distance(teammate, player) < 18;", "            return isAhead && teammate.onPitch && !teammate.redCard && (teammate.target.y<pitch.width/2)===(player.y<pitch.width/2) && Math.abs(teammate.y-pitch.width/2)>Math.abs(player.y-pitch.width/2) && this.distance(teammate, player) < 18;");
// Assign distinct runners to defenders, without creating additional ball chasers.
replace("    private decidePlayerIntents(): void {",`    private eraMarkers = new Map<string,SimulatedPlayer>();
    private eraAssignMarkers(owner: SimulatedPlayer|null): void {
        this.eraMarkers.clear();
        if (!owner) return;
        const d=this.attackDirection(owner.side);
        if ((owner.x-pitch.length/2)*d < -5) return;
        const defenders=this.playersAgainst(owner.side).filter(p=>defencePositions.includes(p.role)&&p.onPitch&&!p.redCard&&p.injurySeverity!=='forced'&&p.id!==this.eraChallenger[p.side]);
        const runners=this.playersForSide(owner.side).filter(p=>p!==owner&&p.role!==Position.GK&&p.onPitch&&!p.redCard&&p.injurySeverity!=='forced'&&(p.x-pitch.length/2)*d>0);
        const pairs=defenders.flatMap(p=>runners.map(r=>({p,r,cost:this.distance(p.target,r)}))).filter(pair=>pair.cost<18).sort((a,b)=>a.cost-b.cost);
        const used=new Set<string>();
        for (const {p,r} of pairs) {
            if (this.eraMarkers.has(p.id)||used.has(r.id)) continue;
            this.eraMarkers.set(p.id,r);used.add(r.id);
        }
    }

    private decidePlayerIntents(): void {`);
replace("        this.eraAssignChallengers();\n        const ballOwner = this.state.ball.owner;", "        this.eraAssignChallengers();\n        const ballOwner = this.state.ball.owner;\n        this.eraAssignMarkers(ballOwner);");
replace("defencePositions.includes(player.role) && this.distance(player, ballOwner) < 18", "this.eraMarkers.has(player.id)");
replace(`        const direction = this.attackDirection(ballOwner.side);

        return this.clampPoint({
            x: player.target.x + this.clamp(ballOwner.x - player.target.x + direction * 4, -8, 8),
            y: player.target.y + this.clamp((ballOwner.y - player.target.y) * 0.33, -6, 6),
        });`,`        const direction = this.attackDirection(ballOwner.side);
        const runner=this.eraMarkers.get(player.id);
        if (!runner) return {...player.target};
        return this.clampPoint({
            x: player.target.x + this.clamp(runner.x - player.target.x + direction * 2, -9, 9),
            y: player.target.y + this.clamp(runner.y - player.target.y, -7, 7),
        });`);

// Box deliveries are crosses/cutbacks, even when travelling to the far post.
replace("if (lateralDistance > 30 && Math.abs(forwardValue) < 12 && pressure < 0.45)", "if (!targetZones.includes('box') && lateralDistance > 30 && Math.abs(forwardValue) < 12 && pressure < 0.45)");

// FM13D: delivery quality, inferred flight, aerial contests and challenge pacing.
replace(`        const quality = this.passQuality(owner, passDistance, pressure);
        const inaccurate = this.random() > quality;
        const route = this.passRoute(owner, targetPlayer);`,`        const route = this.passRoute(owner, targetPlayer);
        const quality = this.eraDeliveryQuality(owner,passDistance,pressure,route);
        const inaccurate = this.random() > quality;`);
replace("    private passQuality(player: SimulatedPlayer",`    private eraDeliveryQuality(player: SimulatedPlayer,distance:number,pressure:number,route:string): number {
        if (route!=='cross' && route!=='cutback') return this.passQuality(player,distance,pressure);
        const delivery = route==='cross' ? player.attributes.crossing : (player.attributes.crossing+player.attributes.passing)/2;
        return this.clamp(0.58+delivery/20*0.30+player.attributes.technique/20*0.15
            +player.attributes.decisions/20*0.08-distance/170-pressure*0.17-player.injuryPerformancePenalty*0.16,0.35,0.94);
    }

    private passQuality(player: SimulatedPlayer`);
replace("        const routeRisk = ['through_ball', 'cross', 'cutback', 'switch_of_play'].includes(route) ? 3 : 0;", "        const routeRisk = route==='cross' ? 1.5 : ['through_ball', 'switch_of_play'].includes(route) ? 3 : 0;");
replace("    private detectPassOutcome(action: ActiveBallAction): RealTimeMatchEvent[] {",`    // The spatial engine is 2D; approximate height along the actual path.
    // Do not allow ground interceptions or first touches at the apex.
    private eraLofted(action: ActiveBallAction): boolean {
        return action.route==='cross'||action.restartType==='corner'&&action.route!=='short_corner'
            ||action.restartType==='goal_kick'&&action.route==='long_kick';
    }
    private eraFlightProgress(action: ActiveBallAction): number {
        const origin=action.origin??action.from;
        const dx=action.target.x-origin.x,dy=action.target.y-origin.y;
        return this.clamp(((this.state.ball.x-origin.x)*dx+(this.state.ball.y-origin.y)*dy)/Math.max(1,dx*dx+dy*dy),0,1);
    }
    private eraFlightHeight(action: ActiveBallAction): number {
        if(!this.eraLofted(action)) return 0;
        const t=this.eraFlightProgress(action);
        return 4*t*(1-t)*(action.route==='long_kick'?5.2:3.1);
    }
    private eraKeeperAttempts = new WeakSet<ActiveBallAction>();
    private eraInterceptionAttempts = new WeakMap<ActiveBallAction,Set<string>>();

    private detectPassOutcome(action: ActiveBallAction): RealTimeMatchEvent[] {`);
replace("        const interferenceEvents = this.resolveOffsideInterference(action);", "        const height=this.eraFlightHeight(action);\n        const interferenceEvents = height<=2.5 ? this.resolveOffsideInterference(action) : [];");
replace("        const aerialDuelEvent = this.detectAerialDuel(action);",`        if(this.eraLofted(action)&&height<=2.5&&this.eraFlightProgress(action)>0.65&&action.targetPlayer&&this.distance(action.targetPlayer,this.state.ball)<2.4){
            const offside=this.resolveOffside(action.targetPlayer,action.offsideCandidateIds,action.from);
            if(offside.length) return offside;
        }
        const aerialDuelEvent = this.detectAerialDuel(action);`);
replace(`        const interceptor = this.playersAgainst(action.teamSide)
            .filter((player) => this.distance(player, this.state.ball) < 1.8)`,`        let attempted=this.eraInterceptionAttempts.get(action);
        if(!attempted){attempted=new Set<string>();this.eraInterceptionAttempts.set(action,attempted);}
        const interceptor = this.playersAgainst(action.teamSide)
            .filter((player) => height<=1.4 && player.onPitch&&!player.redCard&&player.injurySeverity!=='forced'
                && (!this.eraLofted(action)||!attempted.has(player.id))&&this.distance(player, this.state.ball) < 1.8)`);
replace("        if (interceptor && (action.inaccurate || this.random() < this.interceptionChance(interceptor, action))) {",`        if(interceptor) attempted.add(interceptor.id);
        if (interceptor && (this.eraLofted(action) ? this.random() < this.clamp(this.interceptionChance(interceptor, action)*(action.inaccurate?1.45:1),0,0.92) : action.inaccurate || this.random()<this.interceptionChance(interceptor,action))) {`);
replace("        if (action.targetPlayer && this.distance(action.targetPlayer, this.state.ball) < this.receiveZone(action)) {", "        if (height<=1.5 && action.targetPlayer && this.distance(action.targetPlayer, this.state.ball) < this.receiveZone(action)) {");
replace("        if (!['corner', 'cross', 'cutback'].includes(action.restartType || action.route || '')) {", "        if (!this.eraLofted(action) || action.route==='long_kick' || this.eraKeeperAttempts.has(action) || this.eraFlightProgress(action)<0.6 || this.eraFlightHeight(action)>2.7) {");
replace("this.distance(goalkeeper, this.state.ball) > 13", "this.distance(goalkeeper, this.state.ball) > 8.5");
replace("        const claimChance = this.clamp(", "        this.eraKeeperAttempts.add(action);\n        const claimChance = this.clamp(");
replace("        if (action.restartType !== 'goal_kick' || action.route !== 'long_kick' || !action.targetPlayer) {", "        if (!this.eraLofted(action) || !action.targetPlayer || this.eraFlightProgress(action)<0.65 || this.eraFlightHeight(action)>2.5) {");
replace("        if (!opponent || this.distance(opponent, action.targetPlayer) > 5) {", "        if (!opponent || opponent.role===Position.GK || this.distance(opponent, action.targetPlayer) > 3.8 || this.distance(opponent,this.state.ball)>4) {");
replace("            this.registerTouch(action.targetPlayer);\n\n            return this.createEvent('aerial_duel', action.targetPlayer, opponent, 'attacker_wins');",`            this.registerTouch(action.targetPlayer);
            this.state.ball.x=action.targetPlayer.x;this.state.ball.y=action.targetPlayer.y;
            this.recordSuccessfulPass(action.route||'open_play',action.targetPlayer);
            this.eraLastPass={from:action.from.id,to:action.targetPlayer.id,possessionId:this.state.possession.id,time:this.state.time};

            return this.createEvent('aerial_duel', action.targetPlayer, opponent, 'attacker_wins');`);
replace("        this.registerTouch(opponent);\n\n        return this.createEvent('aerial_duel', opponent, action.targetPlayer, 'defender_wins');",`        this.registerTouch(opponent);
        this.state.ball.x=opponent.x;this.state.ball.y=opponent.y;

        return this.createEvent('aerial_duel', opponent, action.targetPlayer, 'defender_wins');`);
// A failed tackle is a decision, not a fresh tackle every half-second.
replace("        const defender = this.nearestOpponent(owner.side, owner);\n        const penaltyAreaChallenge",`        const defender = this.playersAgainst(owner.side).filter(p=>p.onPitch&&!p.redCard&&p.injurySeverity!=='forced'
            && (p.role!==Position.GK||this.eraCanHandle(p,owner)))
            .sort((a,b)=>this.distance(a,owner)-this.distance(b,owner))[0];
        const penaltyAreaChallenge`);
replace("        if (defender.actionCooldown > 0) {\n            return [];\n        }\n\n        const challengeEvent",`        if (defender.actionCooldown > 0) {
            return [];
        }
        const d=this.attackDirection(owner.side);
        const goalSide=(defender.x-owner.x)*d>=-0.25;
        // A trailing defender can still challenge but is less effective and more prone to fouling.
        const challengeEvent`);
replace("0.04 + defender.attributes.tackling / 20 * 0.08 - owner.attributes.dribbling / 20 * 0.06 - defender.injuryPerformancePenalty * 0.04,\n            0.01,\n            0.12,",`0.07 + defender.attributes.tackling / 20 * 0.15 + defender.attributes.positioning/20*0.04
                - owner.attributes.dribbling / 20 * 0.10 - defender.injuryPerformancePenalty * 0.08 - (goalSide?0:0.035),
            0.025,
            0.25,`);
replace("            0.002\n            + defender.attributes.aggression / 20 * 0.008\n            + this.state.referee.strictness / 100 * 0.006\n            + defender.tackleTimingRisk * 0.005,\n            0.001,\n            0.012,",`            0.004
            + defender.attributes.aggression / 20 * 0.018
            + this.state.referee.strictness / 100 * 0.014
            + defender.tackleTimingRisk * 0.012
            + (goalSide?0:0.008),
            0.002,
            0.036,`);
replace("        defender.actionCooldown = 0.55;", "        defender.actionCooldown = 1.8;");

// Extra viable deliveries increase attacking time: demand a clearer shooting window.
replace("            0.003,\n            distanceToGoal > 24 ? 0.004 : 0.045,\n        );", "            0.0015,\n            distanceToGoal > 24 ? 0.004 : 0.045,\n        ) * 0.48;");
// With longer build-up, discourage immediately handing the ball straight back unless tightly pressed.
replace("return Math.max(0,1-pressure*1.8)*6;", "return Math.max(0,1-pressure*1.35)*10;");

// FM13E: position-aware keepers and physically consistent shot resolution.
replace(`                    const depth = direction > 0 ? ball.x : pitch.length-ball.x;
                    target.x = direction > 0 ? this.clamp(3+depth*0.07,3,9) : pitch.length-this.clamp(3+depth*0.07,3,9);
                    target.y = pitch.width/2 + this.clamp((ball.y-pitch.width/2)*0.18,-4,4);`,`                    Object.assign(target,this.eraKeeperAnchor(player,ball));`);
replace("    private resetPlayersToFormation(): void {",`    private eraKeeperAnchor(keeper: SimulatedPlayer,ball: Vector2): Vector2 {
        const d=this.attackDirection(keeper.side);
        const depth=d>0?ball.x:pitch.length-ball.x;
        const center=pitch.width/2;
        let advance=this.clamp(3+depth*0.07,3,9);
        const owner=this.state.ball.owner;
        // Close the angle when facing a central attacker with no nearby cover.
        if(owner&&owner.side!==keeper.side&&depth>5&&depth<19&&Math.abs(ball.y-center)<12) {
            const cover=this.playersForSide(keeper.side).some(p=>p!==keeper&&p.onPitch&&!p.redCard
                &&p.injurySeverity!=='forced'&&this.distance(p,owner)<3.2&&(p.x-owner.x)*d<0);
            if(!cover) advance=this.clamp(depth*0.55,3,8);
        }
        if(owner&&owner.side!==keeper.side&&depth<6&&Math.abs(ball.y-center)<12) advance=Math.min(advance,Math.max(0.8,depth-1));
        const angleShift=this.clamp((ball.y-center)*advance/Math.max(depth,7),-4,4);
        return this.clampPoint({x:d>0?advance:pitch.length-advance,y:center+angleShift});
    }

    private eraKeeperShotTarget(keeper: SimulatedPlayer,action: ActiveBallAction): Vector2 {
        const d=this.attackDirection(keeper.side);
        const depth=this.clamp(d>0?keeper.x:pitch.length-keeper.x,1,8);
        const x=d>0?depth:pitch.length-depth;
        const origin=action.origin??action.from;
        const dx=action.target.x-origin.x;
        const t=Math.abs(dx)>0.01?this.clamp((x-origin.x)/dx,0,1):1;
        const y=origin.y+(action.target.y-origin.y)*t;
        // Track the shot within the goal mouth, do not chase it outfield.
        return this.clampPoint({x,y:this.clamp(y,pitch.width/2-pitch.goalWidth/2-0.6,pitch.width/2+pitch.goalWidth/2+0.6)});
    }

    private resetPlayersToFormation(): void {`);
replace("            if (activePass?.targetPlayer === player) {",`            const shot=this.state.activeBallAction;
            if(player.role===Position.GK&&shot?.type==='shot'&&shot.teamSide!==player.side) {
                player.currentIntent=this.intent('hold_shape',this.eraKeeperShotTarget(player,shot),{duration:1,urgency:0.92});
                return;
            }

            if (activePass?.targetPlayer === player) {`);
replace(`        const target = {
            x: goal.x,
            y: goal.y + (this.random() - 0.5) * pitch.goalWidth * 2.0 * (1.08 - quality),
        };`,`        const target = this.eraShotTarget(owner,goal,quality);`);
replace("    private startShot(owner: SimulatedPlayer): RealTimeMatchEvent {",`    private eraShotTarget(owner:SimulatedPlayer,goal:Vector2,quality:number): Vector2 {
        const keeper=this.goalkeeperFor(this.oppositeSide(owner.side));
        const offset=keeper ? this.clamp((goal.y-keeper.y)*0.3,-0.8,0.8)*(owner.attributes.composure/20) : 0;
        // Better finishers have a narrower spread while still capable of missing.
        const spread=pitch.goalWidth*4.05*(1.1-quality);
        return {x:goal.x,y:goal.y+offset+(this.random()-0.5)*spread};
    }

    private startShot(owner: SimulatedPlayer): RealTimeMatchEvent {`);
replace("        const goalY = pitch.width / 2;\n        const inGoalFrame = Math.abs(this.state.ball.y - goalY) <= pitch.goalWidth / 2;",`        const goalY = pitch.width / 2;
        // Determine the actual line-crossing point, not the overshot end of a simulation tick.
        const goalX=this.goalCenterAgainst(action.teamSide).x;
        const velocity=this.state.ball.velocity;
        const crossingY=Math.abs(velocity.x)>0.0001
            ? this.state.ball.y+(goalX-this.state.ball.x)*velocity.y/velocity.x
            : action.target.y;
        this.state.ball.x=goalX;this.state.ball.y=crossingY;
        const inGoalFrame = Math.abs(crossingY - goalY) <= pitch.goalWidth / 2;`);
replace(`        const goalkeeperQuality = goalkeeper ? goalkeeper.player.ratingAverage() / 20 : 0.55;
        const saveChance = this.clamp(0.32 + goalkeeperQuality * 0.32 - action.quality * 0.30, 0.18, 0.72);`,`        const saveChance=goalkeeper?this.eraSaveChance(goalkeeper,action,crossingY):0;`);
replace("            const spill = this.random() < 0.18;\n            const closeDown = this.distance(action.from, goalkeeper) < 16;",`            const spill = this.random() < this.eraSpillChance(goalkeeper,action);
            const closeDown = this.distance(action.origin??action.from, goalkeeper) < 12;`);
replace(`        if (!inGoalFrame && this.random() < 0.16) {
            const missEvent = this.createEvent('miss', action.from, undefined, \`\${action.route || 'open_play'}_deflected_behind\`, {
                chanceQuality: action.chanceQuality || action.quality,
            });
            const restartEvent = this.prepareRestart('corner', action.teamSide, {
                x: this.goalCenterAgainst(action.teamSide).x,
                y: this.state.ball.y < pitch.width / 2 ? 0 : pitch.width,
            }, 'goal_line');

            return [missEvent, restartEvent];
        }

`, "");
replace("    private detectShotOutcome(action: ActiveBallAction): RealTimeMatchEvent[] {",`    private eraSaveChance(keeper:SimulatedPlayer,action:ActiveBallAction,crossingY:number): number {
        const origin=action.origin??action.from;
        const goal=this.goalCenterAgainst(action.teamSide);
        const dx=goal.x-origin.x;
        const t=Math.abs(dx)>0.01?this.clamp((keeper.x-origin.x)/dx,0,1):1;
        const shotY=origin.y+(crossingY-origin.y)*t;
        const lateral=Math.abs(keeper.y-shotY);
        const attrs=keeper.attributes;
        const reactions=attrs.reflexes/20,positioning=attrs.positioning/20,agility=attrs.agility/20;
        const close=this.distance(origin,goal)<15;
        const time=this.clamp(this.distance(origin,goal)/34,0,1.2);
        const reach=0.85+agility*1.15+reactions*0.65+time*0.7;
        const positioningPenalty=Math.max(0,lateral-reach)*0.14;
        const advancedBeyondShooter=(keeper.x-origin.x)*this.attackDirection(action.teamSide)<0;
        return this.clamp(0.48+reactions*0.24+positioning*0.13+agility*0.10
            +(close?attrs.oneOnOnes/20*0.10:time*0.07)-action.quality*0.29
            -positioningPenalty-(advancedBeyondShooter?0.25:0)-keeper.injuryPerformancePenalty*0.18,0.04,0.88);
    }

    private eraSpillChance(keeper:SimulatedPlayer,action:ActiveBallAction): number {
        return this.clamp(0.29-keeper.attributes.handling/20*0.22+action.quality*0.10
            +keeper.injuryPerformancePenalty*0.15,0.04,0.38);
    }

    private detectShotOutcome(action: ActiveBallAction): RealTimeMatchEvent[] {`);
replace("        const goalkeeperPosition = goalkeeper\n            ? this.clamp(this.distance(goalkeeper, goal) / 18, 0, 1) * 0.04\n            : 0.02;",`        const goalkeeperPosition = goalkeeper
            ? 0
            : 0.06;
        // Narrow the shooting angle when the visible goal mouth is small.
        const dx=Math.max(0.25,Math.abs(goal.x-player.x));
        const left=Math.atan2(goal.y-pitch.goalWidth/2-player.y,dx);
        const right=Math.atan2(goal.y+pitch.goalWidth/2-player.y,dx);
        const narrowAngle=this.clamp(1-(right-left)/0.42,0,1)*0.12;`);
replace("            - anglePenalty\n            - player.injuryPerformancePenalty * 0.2,", "            - anglePenalty\n            - narrowAngle\n            - player.injuryPerformancePenalty * 0.2,");
replace("        return this.playersForSide(side).find((player) => player.role === Position.GK) || this.playersForSide(side)[0] || null;", "        return this.playersForSide(side).find(player=>player.role===Position.GK&&player.onPitch&&!player.redCard&&player.injurySeverity!=='forced')||null;");
// At most one block attempt per defender per shot; check the segment actually travelled this tick.
replace("    private detectShotBlock(action: ActiveBallAction): RealTimeMatchEvent | null {",`    private eraShotBlocks=new WeakMap<ActiveBallAction,Set<string>>();
    private eraShotSegmentPoint(player:Vector2,action:ActiveBallAction): Vector2 {
        const ball=this.state.ball,origin=action.origin??action.from;
        const dx=ball.velocity.x*this.tickSeconds/0.985,dy=ball.velocity.y*this.tickSeconds/0.985;
        const travel=Math.hypot(dx,dy);
        if(travel<0.001) return {x:ball.x,y:ball.y};
        const length=Math.min(travel,this.distance(origin,ball));
        const sx=ball.x-dx/travel*length,sy=ball.y-dy/travel*length;
        const t=this.clamp(((player.x-sx)*(ball.x-sx)+(player.y-sy)*(ball.y-sy))/Math.max(0.001,length*length),0,1);
        return this.clampPoint({x:sx+(ball.x-sx)*t,y:sy+(ball.y-sy)*t});
    }
    private eraShotSegmentDistance(player:Vector2,action:ActiveBallAction): number {
        return this.distance(player,this.eraShotSegmentPoint(player,action));
    }

    private detectShotBlock(action: ActiveBallAction): RealTimeMatchEvent | null {`);
replace(`        const blocker = this.playersAgainst(action.teamSide)
            .filter((player) => player.role !== Position.GK && this.distance(player, this.state.ball) < 1.6)
            .sort((a, b) => this.distance(a, this.state.ball) - this.distance(b, this.state.ball))[0];`,`        let tried=this.eraShotBlocks.get(action);
        if(!tried){tried=new Set<string>();this.eraShotBlocks.set(action,tried);}
        const blocker = this.playersAgainst(action.teamSide)
            .filter(player=>player.role!==Position.GK&&player.onPitch&&!player.redCard&&player.injurySeverity!=='forced'
                &&!tried.has(player.id)&&this.eraShotSegmentDistance(player,action)<1.15)
            .sort((a,b)=>this.eraShotSegmentDistance(a,action)-this.eraShotSegmentDistance(b,action))[0];`);
replace("        const blockChance = this.clamp(0.18 + blocker.attributes.bravery", "        tried.add(blocker.id);\n        const blockChance = this.clamp(0.18 + blocker.attributes.bravery");
// Avoid dribbling onto the goal line and shooting from a zero-depth position.
replace("x: player.x + direction * 8,","x: direction>0 ? Math.min(player.x+8,pitch.length-(wide?2:5)) : Math.max(player.x-8,wide?2:5),");
replace("        const shootingRange = midfieldPositions.includes(player.role) ? 25 : 21;", "        const shootingRange = midfieldPositions.includes(player.role) ? 25 : 21;\n        const shotDepth=Math.abs(goal.x-player.x);");
replace("player.actionCooldown === 0 && distanceToGoal < shootingRange && this.random()", "player.actionCooldown === 0 && shotDepth>=1.5 && distanceToGoal < shootingRange && this.random()");
replace("        this.state.ball.owner = null;\n        this.state.ball.velocity = this.randomPoint(5, 12);", "        Object.assign(this.state.ball,this.eraShotSegmentPoint(blocker,action));\n        this.state.ball.owner = null;\n        this.state.ball.velocity = this.randomPoint(5, 12);");
// FM13F: club tactics reach the engine. Man or zonal marking, a back line that steps as
// one unit, and the first seconds after open-play possession changes hands.
replace('    compactness: number;\n    focus: AttackingFocus;\n}', "    compactness: number;\n    focus: AttackingFocus;\n    // Era-only: man-to-man marking extends tracking to midfielders and deeper positions.\n    marking?: 'zonal' | 'man';\n}");
replace("if ((owner.x-pitch.length/2)*d < -5) return;", "const man=this.tactics(this.oppositeSide(owner.side)).marking==='man';\n        if ((owner.x-pitch.length/2)*d < (man?-20:-5)) return;");
replace("const defenders=this.playersAgainst(owner.side).filter(p=>defencePositions.includes(p.role)&&", "const defenders=this.playersAgainst(owner.side).filter(p=>(defencePositions.includes(p.role)||(man&&midfieldPositions.includes(p.role)))&&");
replace("&&(p.x-pitch.length/2)*d>0);", "&&(p.x-pitch.length/2)*d>(man?-15:0));");
replace(".filter(pair=>pair.cost<18)", ".filter(pair=>pair.cost<(man?24:18))");
replace("                player.target = this.clampPoint(target);\n            });\n        });\n    }", `                player.target = this.clampPoint(target);
            });
            if (!hasBall && this.state.phase === 'open_play') this.eraHoldDefensiveLine(side, players);
        });
    }

    // Out of possession the back line steps as one unit, stays goal-side of the ball
    // and does not drop onto its own goal line. Markers still follow their runners.
    private eraHoldDefensiveLine(side: TeamSide, players: SimulatedPlayer[]): void {
        const line = players.filter(p=>defencePositions.includes(p.role)&&p.onPitch&&!p.redCard&&p.injurySeverity!=='forced');
        if (line.length < 2) return;
        const d = this.attackDirection(side);
        const depth = (x: number) => d > 0 ? x : pitch.length - x;
        const average = line.reduce((sum,p)=>sum+depth(p.target.x),0)/line.length;
        const lineDepth = this.clamp(Math.min(average, depth(this.state.ball.x)-3), 6, 60);
        for (const p of line) p.target = this.clampPoint({x:d>0?lineDepth:pitch.length-lineDepth,y:p.target.y});
    }`);
replace("    private eraMarkers = new Map<string,SimulatedPlayer>();", `    // Transition window: four seconds after open-play possession changes hands.
    // Restarts and a team regaining its own loose ball are not transitions.
    private eraPossessor: TeamSide|null = null;
    private eraTransition: {winner:TeamSide,time:number}|null = null;
    private eraCounterPresser: Record<TeamSide,string|null> = {home:null,away:null};

    private eraTrackTransition(): void {
        const side = this.eraPossessingSide();
        if (side && side !== this.eraPossessor) {
            this.eraTransition = this.state.phase === 'open_play' && this.eraPossessor ? {winner:side,time:this.state.time} : null;
            this.eraPossessor = side;
        }
        if (this.eraTransition && (this.state.phase !== 'open_play' || this.state.time-this.eraTransition.time > 4)) this.eraTransition = null;
        this.eraCounterPresser = {home:null,away:null};
        const owner = this.state.ball.owner;
        if (!this.eraTransition || !owner || owner.side !== this.eraTransition.winner) return;
        const loser = this.oppositeSide(owner.side);
        if (!this.eraCounterPresses(loser)) return;
        // Pressing sides send a second player at the new carrier; others recover.
        const helper = this.playersForSide(loser).filter(p=>p.onPitch&&!p.redCard&&p.injurySeverity!=='forced'
            &&p.role!==Position.GK&&p.id!==this.eraChallenger[loser]&&this.distance(p,owner)<14)
            .sort((a,b)=>this.distance(a,owner)-this.distance(b,owner))[0];
        this.eraCounterPresser[loser] = helper?.id ?? null;
    }

    private eraCounterPresses(side: TeamSide): boolean {
        const t = this.tactics(side);
        return t.press >= 58 || t.style === 'high_press';
    }

    private eraInTransition(side: TeamSide, won: boolean): boolean {
        return !!this.eraTransition && (this.eraTransition.winner === side) === won;
    }

    private eraMarkers = new Map<string,SimulatedPlayer>();`);
replace("        this.eraAssignMarkers(ballOwner);", "        this.eraAssignMarkers(ballOwner);\n        this.eraTrackTransition();");
replace("        if (this.eraMarkers.has(player.id)) {\n            return this.intent('track_runner'", `        if (this.eraCounterPresser[player.side] === player.id) {
            return this.intent('press', {x:ballOwner.x,y:ballOwner.y}, {duration:1,urgency:0.8,tacticalRisk:this.pressRisk(player.side)});
        }
        if (this.eraInTransition(player.side,false) && !this.eraCounterPresses(player.side)
            && (defencePositions.includes(player.role) || midfieldPositions.includes(player.role))
            && !this.eraMarkers.has(player.id) && (player.x-ballOwner.x)*this.attackDirection(player.side) > 6) {
            // Defenders and midfielders caught well ahead of the ball sprint back; forwards stay up.
            return this.intent('recover', {...player.target}, {duration:1,urgency:0.85,tacticalRisk:0.1});
        }
        if (this.eraMarkers.has(player.id)) {
            return this.intent('track_runner'`);
replace("        if (player.role === Position.GK) return this.intent('hold_shape',{...player.target},{duration:2,urgency:0.35});\n        const sameFlank", `        if (player.role === Position.GK) return this.intent('hold_shape',{...player.target},{duration:2,urgency:0.35});
        // Forwards break as soon as the ball is won; high-tempo sides also send their wide men.
        if (this.eraInTransition(player.side,true)
            && (attackPositions.includes(player.role) || (this.tactics(player.side).tempo >= 60 && this.eraFlankRole(player.role)))) {
            return this.intent('make_forward_run', this.forwardRunTarget(player), {duration:2.5,urgency:0.86,tacticalRisk:0.5});
        }
        const sameFlank`);
replace("        const passChance = this.clamp(0.035 + tempo * 0.085", "        const counter = this.eraInTransition(player.side,true) && tactics.tempo >= 60 ? 0.06 : 0;\n        const passChance = this.clamp(counter + 0.035 + tempo * 0.085");
// FM26 era realism: 1990-91 discipline and offside (docs/FM26-ENGINE-REALISM.md).
// Referees gave fewer cautions for the number of fouls, and a booked player was both more careful and
// less likely to be booked again, so second yellows (most of the sendings-off) become rare.
replace(`        const foulChance = penaltyAreaChallenge
            ? baseFoulChance * 0.03
            : baseFoulChance;`,`        // FM26: more fouls overall; a booked player goes in less recklessly.
        const eraFoulChance = baseFoulChance * ERA_DISCIPLINE.foul * (defender.yellowCards > 0 ? ERA_DISCIPLINE.bookedFoul : 1);
        const foulChance = penaltyAreaChallenge
            ? eraFoulChance * 0.03 * ERA_DISCIPLINE.inBox
            : eraFoulChance;`);
replace("        if (this.random() >= bookingChance) {","        // FM26: fewer cautions per foul, and a second caution for the same player is rarer still.\n        if (this.random() >= bookingChance * ERA_DISCIPLINE.booking * (defender.yellowCards > 0 ? ERA_DISCIPLINE.secondBooking : 1)) {");
replace("        const seriousChance = this.clamp(0.003 + defender.aggressionRisk * 0.009 + defender.tackleTimingRisk * 0.008, 0.003, 0.025);","        const seriousChance = this.clamp(0.003 + defender.aggressionRisk * 0.009 + defender.tackleTimingRisk * 0.008, 0.003, 0.025) * ERA_DISCIPLINE.serious;");
// Offside: a passer sometimes misjudges a runner beyond the line, more often with poor decisions and vision.
replace("selectionRoll < offsideSelectionErrorChance","selectionRoll < this.eraOffsideMisjudge(owner)");
replace("    private selectPassTarget(owner: SimulatedPlayer): SimulatedPlayer | null {",`    // FM26: chance that a passer plays the ball to a team-mate standing offside.
    private eraOffsideMisjudge(owner: SimulatedPlayer): number {
        const read = (owner.attributes.decisions + owner.attributes.vision) / 40;
        return ERA_OFFSIDE.misjudge + (1 - read) * ERA_OFFSIDE.poorRead;
    }

    private selectPassTarget(owner: SimulatedPlayer): SimulatedPlayer | null {`);
replace("const offsideSelectionErrorChance = 0.006;",`const offsideSelectionErrorChance = 0.006;
// FM26 era realism tuning, measured against 1990s English league figures.
const ERA_DISCIPLINE = { foul: 1.55, bookedFoul: 0.6, booking: 0.5, secondBooking: 0.3, serious: 0.35, denial: 0.25, inBox: 0.6 };
const ERA_OFFSIDE = { misjudge: 0.4, poorRead: 0.3, spell: 40, overrun: 0.45, beyond: 2 };`);
// FM27 era finishing: shoot when the chance is there instead of carrying the ball onto the keeper
// (docs/FM27-FINISHING.md). Chance per 0.25 s tick by distance band, shaped by the player, the angle,
// a closing goalkeeper or defender, and a better-placed team-mate.
replace("        const shootingRange = midfieldPositions.includes(player.role) ? 25 : 21;","        const shootingRange = midfieldPositions.includes(player.role) ? ERA_FINISHING.rangeMidfield : ERA_FINISHING.range;");
replace("this.shootingIntentChance(player, distanceToGoal)","this.eraShootingIntent(player, distanceToGoal)");
replace("    private shootingIntentChance(player: SimulatedPlayer, distanceToGoal: number): number {",`    private eraShootingIntent(player: SimulatedPlayer, d: number): number {
        const a = player.attributes, f = ERA_FINISHING;
        const goal = this.goalCenterAgainst(player.side);
        const band = d < 8 ? f.close : d < 12 ? f.near : d < 18 ? f.edge : d < 24 ? f.outside : f.long * (0.4 + a.longShots / 20);
        const skill = 0.7 + (a.finishing + a.composure + a.decisions) / 60 * 0.6;
        const angle = this.clamp(Math.abs(player.y - goal.y) / (pitch.width / 2), 0, 1);
        const keeper = this.goalkeeperFor(this.oppositeSide(player.side));
        const keeperGap = keeper ? this.distance(player, keeper) : 99;
        // Shoot before the keeper or a defender arrives, rather than running into them.
        const closing = d < 18 && keeperGap < f.keeperGap ? f.keeperUrgency * (1 - keeperGap / f.keeperGap) : 0;
        const pressure = d < 22 ? this.pressureAround(player) * f.pressureUrgency : 0;
        const d2 = this.distance;
        const better = d > 12 && this.playersForSide(player.side).some(p => p !== player && p.onPitch && !p.redCard
            && d2.call(this, p, goal) < d - 6 && d2.call(this, p, player) < 22
            && this.playersAgainst(player.side).every(o => d2.call(this, o, p) > 3));
        const mentality = this.tactics(player.side).mentality === 'attacking' ? 1.15 : this.tactics(player.side).mentality === 'defensive' ? 0.85 : 1;
        return this.clamp((band * skill * (1 - angle * f.anglePenalty) * (better ? f.betterPlaced : 1) + closing + pressure) * mentality, 0, 0.6);
    }

    private shootingIntentChance(player: SimulatedPlayer, distanceToGoal: number): number {`);
replace("const offsideSelectionErrorChance = 0.006;",`const offsideSelectionErrorChance = 0.006;
// FM27 era finishing tuning: shot chance per 0.25 s tick by distance band. Weighted towards the
// edge of the box and range, so attackers shoot before they reach the keeper (docs/FM27-FINISHING.md).
const ERA_FINISHING = { close: 0.001, near: 0.003, edge: 0.007, outside: 0.008, long: 0.004, range: 26, rangeMidfield: 30,
    keeperGap: 8, keeperUrgency: 0.0005, pressureUrgency: 0.001, anglePenalty: 0.7, betterPlaced: 0.5 };`);
fs.writeFileSync(file,source);
console.log('Applied era rules, team shape, FM13E keeper positioning and FM13F team tactics and transitions');
