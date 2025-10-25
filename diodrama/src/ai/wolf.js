import { Calc, DioramaPieceState } from 'pixi-common'
import AIHandler, { AIStrategy } from './ai'

import { Idle, Roam } from './strategies'


/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('../game').default} Game
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 */
export default class WolfHandler extends AIHandler {
    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) {
        // console.log(`WolfHandler.stateChange() from:${from} to:${to}`)
        
        if (from === DioramaPieceState.EMERGE) {
            this.nextStrategy = AIStrategy.NEXT.ATTACK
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
        if (this.character.stateIs(DioramaPieceState.DIE)) {
            super.doDeathMove(0.4, 0.2)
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
            if (this.nextStrategy === AIStrategy.NEXT.ATTACK) {
                this.startStrategy(new BeamAttack(Calc.randomInteger(1, 2), this))
            } else if (this.nextStrategy === AIStrategy.NEXT.MOVE) {
                this.startStrategy(new Roam(Calc.randomInteger(1, 2)))
            } else {
                if (Calc.randomBoolean(70)) {
                    this.startStrategy(new BeamAttack(Calc.randomInteger(1, 2), this))
                } else {
                    this.startStrategy(new Idle(2, AIStrategy.NEXT.MOVE))
                }
            }
        }
        return super.update()
    }
}

class BeamAttack extends AIStrategy {
    /**
     * 
     * @param {number} attackDuration 
     * @param {WolfHandler} handler 
     */
    constructor(attackDuration, handler) {
        super(AIStrategy.TYPE.ATTACK)
        
        this.duration = attackDuration
        this.handler = handler

        this.isVertical = Calc.randomBoolean()
        this.count = 0
        this.isActive = false
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (character.isMoving) { // still moving from previous strategy
            return AIStrategy.NEXT.CONTINUE
        } else if(!character.stateIs(DioramaPieceState.ATTACK)) {
            // console.log('AI-Wolf - BeamAttack START')
            character.updateState(DioramaPieceState.ATTACK)
            this.isActive = true
            game.engine.timer.onceAfter(300, () => {
                if (this.isActive) { // in case of abort()
                    this.activateBeam(game, character)
                }
            })
            return AIStrategy.NEXT.CONTINUE
        } else if (this.isActive) {
            if (this.count < this.duration) {        
                this.count++
                // console.log('AI-Wolf - BeamAttack IN PROGRESS')
                return AIStrategy.NEXT.CONTINUE
            } else {
                // console.log('AI-Wolf - BeamAttack DONE')
                return AIStrategy.NEXT.MOVE
            }
        } else {
            // console.log('AI-WOLF - BEAM NOT ACTIVE')
            return AIStrategy.NEXT.MOVE
        }
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     */
    abort(game, character) {
        this.isActive = false
        /**
         * @type {PIXI.AnimatedSprite}
         */
        const beam = character.activeBeam
        if (beam) {
            beam.onFrameChange = null
            beam.gotoAndStop(0)
            game.diorama.removeFromSurface(beam)
            character.activeBeam = null
        }
        character.updateState(DioramaPieceState.IDLE)
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     */
    activateBeam(game, character) {
        /**
         * @type {PIXI.AnimatedSprite}
         */
        let beam = null
        const beamLocation = { x: 0, y: 0 }
        if (this.isVertical) {
            beam = character.verticalBeam
            beamLocation.x = character.location.x
        } else {
            beam = character.horizontalBeam
            beamLocation.x = 250
            beamLocation.y = character.location.y
        }
        character.activeBeam = beam
        game.diorama.addToSurface(beam, beamLocation)
        
        beam.gotoAndPlay(0)
        beam.onFrameChange = (frame) => {
            if(this.checkCollision(frame, character, game.player)) {
                if (this.handler.doAttackHitsPlayer()) {
                    beam.stop()
                    this.isActive = false
                }
            } else {
                if (frame === 5) {
                    character.activeBeam.gotoAndPlay(0)
                }
            }
        }
    }

    checkCollision(frame, character, player) {
        let beamWidth = 10
        switch (frame) {
        case 1:
        case 5:
            beamWidth = 20
            break
        case 2:
        case 4:
            beamWidth = 25
            break
        case 3:
            beamWidth = 30
            break
        default:
        }

        if (this.isVertical) {
            const xD = Math.abs(character.location.x - player.location.x)
            if (xD <= beamWidth) {
                return true
            }
        } else {
            const yD = Math.abs(character.location.y - player.location.y)
            if (yD <= beamWidth) {
                return true
            }
        }
        return false
    }
}