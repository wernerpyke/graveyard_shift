import { Calc, DioramaPieceState } from 'pixi-common'
import AIHandler, { AIStrategy } from './ai'

import { Idle, Roam, Flee, BashAttack } from './strategies'

/*
    Weird bugs:
    - sometimes flee keeps the attack sprite and speed
*/


/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 */
export default class GhostHandler extends AIHandler {
    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) {
        // console.log(`GhostHandler.stateChanged() from:${from} to:${to}`)

        if (from === DioramaPieceState.EMERGE) { // roam immediately
            this.nextStrategy = AIStrategy.NEXT.MOVE
            return
        }
        
        // Precedence order is important - first 'to' then 'from'
        if (to === DioramaPieceState.HIT) {
            super.doStartCharacterHit()
        } else if (to === DioramaPieceState.DIE) {
            super.doStartDeath()
        } else if (from === DioramaPieceState.HIT) {
            super.doEndCharacterHit()
        } else if (from === DioramaPieceState.DIE) {
            super.doEndDeath()
        }
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     */
    moved(from, to) { // eslint-disable-line no-unused-vars
        const character = this.character
        if (character.stateIs(DioramaPieceState.DIE)) {
            super.doDeathMove()
        } else if (character.stateIs(DioramaPieceState.ATTACK)) {
            const player = this.game.player
            if (character.collidesWith(player)) {
                if (player.canBeHit) {
                    this.game.player.registerHit()
                }
                character.stop()
                this.startStrategy(new Flee(false))
            }
        }
    }

    update() {
        const character = this.character
        if (character.stateIs(DioramaPieceState.EMERGE)) {
            return true
        } else if(!this.isAlive) {
            return false
        } else if (this.skipUpdates > 0) {
            this.skipUpdates--
            return true
        }

        const distance = this.game.diorama.distanceBetween(character.location, this.game.player.location)
        if (character.isMoving) {
            if ((distance.gridCells <= 2) && this.canAttack()) {
                this.startStrategy(new BashAttack())
            }
        } else {
            if (character.stateIs(DioramaPieceState.HIT)) {
                this.startStrategy(new Flee(true))
            } else if (distance.gridCells <= 1) {
                if (!this.currentStrategyIs(AIStrategy.TYPE.DEFEND)) {
                    this.startStrategy(new Flee(false))
                }
            }
        }

        if(!this.hasStrategy) {
            if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
                this.startStrategy(new Roam(2))
            } else {
                switch(Calc.randomInteger(0, 2)) {
                case 0:
                case 1:
                    this.startStrategy(new Roam(2))
                    break
                default:
                    this.startStrategy(new Idle(2))
                }
            }
        }
        
        return super.update()
    }

    canAttack() {
        const character = this.character
        if(character.stateIs(DioramaPieceState.HIT) || character.stateIs(DioramaPieceState.DIE)) {
            return false
        }
        if (this.currentStrategyIs(AIStrategy.TYPE.DEFEND)) { 
            return Calc.randomBoolean(30) // wait for Flee() to complete 70% of the time
        }
        return true
    }
}