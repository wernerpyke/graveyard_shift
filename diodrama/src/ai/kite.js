import { Calc, DioramaPieceState } from 'pixi-common'
import AIHandler, { AIStrategy } from './ai'
import { Roam } from './strategies'

/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 */
export default class KiteHandler extends AIHandler {
    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) {
        // console.log(`KiteHandler.stateChanged() from:${from} to:${to}`)

        if(from === DioramaPieceState.EMERGE) {
            this.nextStrategy = AIStrategy.NEXT.ATTACK
            return
        }
        
        // Precedence order is important - first 'to' then 'from'
        if (to === DioramaPieceState.HIT) {
            super.doStartCharacterHit()
        } else if (to === DioramaPieceState.DIE) {
            super.doStartDeath()
        } else if (from === DioramaPieceState.HIT) { // Important lowest priority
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
                this.startStrategy(new Roam(2))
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

        if(!this.hasStrategy) {
            if(this.nextStrategy === AIStrategy.NEXT.ATTACK) {
                this.startStrategy(new RunAttack(3))
            } else if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
                this.startStrategy(new Roam(1))
            } else {
                if (Calc.randomBoolean()) {
                    this.startStrategy(new Roam(Calc.randomInteger(1, 3)))
                } else {
                    this.startStrategy(new RunAttack(Calc.randomInteger(1, 3)))
                }
            }
        }
        
        return super.update()
    }

    get canBeHit() {
        return (this.character.state !== DioramaPieceState.ATTACK) && 
                (this.character.state !== DioramaPieceState.HIT) &&
                (this.character.state !== DioramaPieceState.DIE)
    }
}

class RunAttack extends AIStrategy {
    constructor(maxMoveCount) {
        super(AIStrategy.TYPE.ATTACK)
        this.moveCount = Calc.randomInteger(1, maxMoveCount)
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (character.isMoving) { // piece is still moving
            this.debug = `IN PROGRESS ${this.moveCount}`
            return AIStrategy.NEXT.CONTINUE
        } else {
            if (this.moveCount <= 0){
                this.debug = 'DONE'
                character.updateState(DioramaPieceState.IDLE)
                return AIStrategy.NEXT.ANY
            }
            this.moveCount--

            const row = Calc.randomInteger(0, 11)
            const column = Calc.randomInteger(0, 11)
            if (game.diorama.characterPathTo(character,  { row: row, column: column })) {
                character.updateState(DioramaPieceState.ATTACK)
                this.debug = `IN PROGRESS ${this.moveCount}`
                return AIStrategy.NEXT.CONTINUE   
            } else {
                this.debug = 'BLOCKED DONE'
                character.updateState(DioramaPieceState.IDLE)
                return AIStrategy.NEXT.ANY
            }
        }
    }
}